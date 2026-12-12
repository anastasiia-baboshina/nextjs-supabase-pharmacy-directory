import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONTRAST_PAIRS, TOKEN_NAMES, contrastRatio, darkTheme, lightTheme, themes } from "@/design/tokens";

describe("design tokens", () => {
  it("light and dark themes define exactly the same tokens, as valid RGB triplets", () => {
    for (const theme of Object.values(themes)) {
      expect(Object.keys(theme).sort()).toEqual([...TOKEN_NAMES].sort());
      for (const v of Object.values(theme)) expect(v).toMatch(/^\d{1,3} \d{1,3} \d{1,3}$/);
    }
  });

  for (const [name, theme] of Object.entries(themes) as [string, typeof lightTheme][]) {
    it.each(CONTRAST_PAIRS)(`${name}: %s on %s has AA contrast`, (fg, bg) => {
      expect(contrastRatio(theme[fg as keyof typeof theme], theme[bg as keyof typeof theme])).toBeGreaterThanOrEqual(4.5);
    });
  }
  it("dark theme differs from light", () => expect(darkTheme).not.toEqual(lightTheme));
});

describe("components use semantic tokens, not raw palette colours", () => {
  const RAW = /\b(?:bg|text|border|ring|accent|fill|stroke|from|to|via|divide|outline|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d+)?\b|#[0-9a-fA-F]{3,8}\b|\brgb\(/;
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const n of readdirSync(dir)) {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(tsx|css)$/.test(n) && !/\.stories\./.test(n) && !p.includes("/design/")) files.push(p);
    }
  };
  walk("src");
  it("scans real files", () => expect(files.length).toBeGreaterThan(10));
  it.each(files)("%s", (file) => {
    const offending = readFileSync(file, "utf8").split("\n").filter((l) => RAW.test(l));
    expect(offending).toEqual([]);
  });
});
