import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** Colours live only in src/app/globals.css (shadcn-style CSS variables, oklch). These tests guard them. */
const css = readFileSync("src/app/globals.css", "utf8");

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
}
const light = block(":root");
const dark = block(".dark");

// oklch -> relative luminance (Bjorn Ottosson's matrices), for WCAG contrast
function luminance(value: string): number {
  const m = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (!m) throw new Error(`not an opaque oklch colour: ${value}`);
  const [L, C, h] = [Number(m[1]), Number(m[2]), (Number(m[3]) * Math.PI) / 180];
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v))); // linear sRGB, clipped to gamut
  return 0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const PAIRS: [string, string][] = [
  ["foreground", "background"], ["card-foreground", "card"], ["popover-foreground", "popover"],
  ["muted-foreground", "background"], ["muted-foreground", "card"], ["muted-foreground", "muted"],
  ["primary-foreground", "primary"], ["secondary-foreground", "secondary"], ["accent-foreground", "accent"],
  ["primary", "background"], ["primary", "card"], ["destructive", "background"],
  ["success", "success-soft"], ["warning", "warning-soft"],
  ["hero-foreground", "hero"], ["hero-muted", "hero"],
];

describe("design tokens (src/app/globals.css)", () => {
  it("light and dark define exactly the same colour tokens", () => {
    const names = (t: Record<string, string>) => Object.keys(t).filter((k) => k !== "radius").sort();
    expect(names(dark)).toEqual(names(light));
    expect(names(light).length).toBeGreaterThan(20);
  });

  it("every colour token is exposed to Tailwind via @theme", () => {
    for (const name of Object.keys(light).filter((k) => k !== "radius")) {
      expect(css, `--color-${name} missing from @theme inline`).toContain(`--color-${name}: var(--${name});`);
    }
  });

  describe.each([["light", light], ["dark", dark]] as const)("%s theme meets WCAG AA (4.5:1) for text", (_name, theme) => {
    it.each(PAIRS)("%s on %s", (fg, bg) => {
      const ratio = contrast(theme[fg]!, theme[bg]!);
      expect(ratio, `${fg} on ${bg} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
    });
  });
});

describe("components use semantic tokens, not raw palette colours", () => {
  const RAW = /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|divide|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d{2,3})?\b|#[0-9a-fA-F]{3,8}\b|\brgb\(/;
  function files(dir: string): string[] {
    return readdirSync(dir).flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? files(p) : [p];
    });
  }
  const sources = files("src").filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".stories.tsx") && !f.endsWith("brand-logos.tsx"));
  it.each(sources)("%s", (file) => {
    const hit = readFileSync(file, "utf8").match(RAW);
    expect(hit?.[0], `raw colour "${hit?.[0]}" in ${file}`).toBeUndefined();
  });
});
