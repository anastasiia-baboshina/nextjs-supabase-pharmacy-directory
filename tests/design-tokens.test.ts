import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastBetween } from "@/lib/color";
import { DEFAULT_THEME_PARAMS, generateTheme } from "@/lib/theme-gen";

/** Colours live only in src/app/globals.css (shadcn-style CSS variables, oklch). These tests guard them. */
const css = readFileSync("src/app/globals.css", "utf8");

function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("\n}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
}
const light = block(":root");
const dark = block(".dark");

const contrast = contrastBetween;

const PAIRS: [string, string][] = [
  ["foreground", "background"], ["card-foreground", "card"], ["popover-foreground", "popover"],
  ["muted-foreground", "background"], ["muted-foreground", "card"], ["muted-foreground", "muted"],
  ["primary-foreground", "primary"], ["secondary-foreground", "secondary"], ["accent-foreground", "accent"],
  ["primary", "background"], ["primary", "card"], ["destructive", "background"],
  ["success", "success-soft"], ["warning", "warning-soft"],
  ["hero-foreground", "hero"], ["hero-muted", "hero"],
];

describe("design tokens (src/app/globals.css)", () => {
  it("shipped palette is exactly what the Theme lab generator produces for the default numbers", () => {
    const { light: l, dark: d } = generateTheme(DEFAULT_THEME_PARAMS);
    expect(light).toMatchObject(l);
    expect(dark).toMatchObject(d);
  });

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
