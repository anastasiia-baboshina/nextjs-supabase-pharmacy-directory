/**
 * Design tokens: the ONLY place colours are defined.
 *
 * Values are "R G B" triplets so Tailwind can add opacity (`bg-brand/50`).
 * tailwind.config.ts turns them into CSS variables for the light and dark themes, and exposes
 * semantic class names (`bg-surface`, `text-muted`, `border-line`, ...). Components must use those
 * names, never raw palette classes like `text-slate-500` (a test enforces it).
 */

export const TOKEN_NAMES = [
  "page", //          page background
  "surface", //       cards, header, inputs
  "fg", //            primary text
  "muted", //         secondary text
  "faint", //         tertiary text (captions)
  "line", //          borders and dividers
  "input-line", //    form control borders
  "brand", //         primary buttons, checkbox accent, focus ring
  "brand-hover", //   primary button hover
  "on-brand", //      text on `brand`
  "brand-text", //    links and brand-coloured text
  "brand-soft", //    soft brand background (distance pill)
  "hero", //          hero banner background
  "hero-fg", //       text on hero
  "hero-muted", //    secondary text on hero
  "success", //       text of success badge
  "success-soft", //  background of success badge
  "quiet", //       text of quiet (grey) badge
  "quiet-soft", //  background of quiet (grey) badge
  "warning", //       text of warning alert
  "warning-soft", //  background of warning alert
  "warning-line", //  border of warning alert
] as const;

export type TokenName = (typeof TOKEN_NAMES)[number];
export type Theme = Record<TokenName, string>;
export type ThemeName = "light" | "dark";

export const lightTheme: Theme = {
  page: "248 250 252",
  surface: "255 255 255",
  fg: "15 23 42",
  muted: "71 85 105",
  faint: "100 116 139",
  line: "226 232 240",
  "input-line": "148 163 184",
  brand: "4 120 87",
  "brand-hover": "6 95 70",
  "on-brand": "255 255 255",
  "brand-text": "6 95 70",
  "brand-soft": "236 253 245",
  hero: "6 78 59",
  "hero-fg": "255 255 255",
  "hero-muted": "209 250 229",
  success: "22 101 52",
  "success-soft": "220 252 231",
  quiet: "51 65 85",
  "quiet-soft": "226 232 240",
  warning: "120 53 15",
  "warning-soft": "255 251 235",
  "warning-line": "252 211 77",
};

export const darkTheme: Theme = {
  page: "10 15 20",
  surface: "22 30 40",
  fg: "241 245 249",
  muted: "148 163 184",
  faint: "130 146 166",
  line: "51 65 85",
  "input-line": "100 116 139",
  brand: "52 211 153",
  "brand-hover": "110 231 183",
  "on-brand": "4 30 22",
  "brand-text": "110 231 183",
  "brand-soft": "6 60 46",
  hero: "6 52 41",
  "hero-fg": "255 255 255",
  "hero-muted": "167 243 208",
  success: "134 239 172",
  "success-soft": "20 83 45",
  quiet: "226 232 240",
  "quiet-soft": "51 65 85",
  warning: "253 230 138",
  "warning-soft": "69 40 10",
  "warning-line": "180 120 20",
};

/** Text/background pairs the UI actually uses. Each must meet WCAG AA (4.5:1) in both themes (see tests). */
export const CONTRAST_PAIRS: [fg: TokenName, bg: TokenName][] = [
  ["fg", "page"], ["fg", "surface"], ["muted", "surface"], ["muted", "page"], ["faint", "surface"],
  ["brand-text", "surface"], ["brand-text", "brand-soft"], ["on-brand", "brand"], ["on-brand", "brand-hover"],
  ["hero-fg", "hero"], ["hero-muted", "hero"],
  ["success", "success-soft"], ["quiet", "quiet-soft"], ["warning", "warning-soft"],
];

export const themes: Record<ThemeName, Theme> = { light: lightTheme, dark: darkTheme };

export const cssVar = (name: TokenName) => `--color-${name}`;

/** { "--color-page": "248 250 252", ... } */
export function themeToCssVars(theme: Theme): Record<string, string> {
  return Object.fromEntries(TOKEN_NAMES.map((n) => [cssVar(n), theme[n]]));
}

/** WCAG contrast ratio between two "R G B" triplets. */
export function contrastRatio(a: string, b: string): number {
  const lum = (rgb: string) => {
    const [r, g, bl] = rgb.split(" ").map((v) => {
      const c = Number(v) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
