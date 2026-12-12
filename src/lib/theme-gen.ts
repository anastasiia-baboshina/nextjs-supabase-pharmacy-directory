/**
 * Generates the whole colour palette (light + dark) from a handful of numbers.
 * The shipped palette in src/app/globals.css is exactly generateTheme(DEFAULT_THEME_PARAMS) (a test checks it),
 * and `themeToCss` turns them into the CSS in globals.css (a test keeps the two in sync).
 */
export interface ThemeParams {
  /** Brand colour hue, 0-360 (156 = green, 190 = teal, 245 = blue). */
  hue: number;
  /** Brand colour intensity, 0-0.2. */
  chroma: number;
  /** Brand colour lightness in the light theme, 0.35-0.65. Lower = darker = more contrast with white. */
  lightness: number;
  /** Hue of the page background / greys in light theme. */
  tintHue: number;
  /** How tinted the greys are, 0 (pure grey) to 0.03. */
  tintChroma: number;
  /** Hue of the lit pharmacy cross. */
  crossHue: number;
  /** Lightness of the hero band, 0.2-0.45. */
  heroLightness: number;
  /** Hue of the dark theme background. */
  darkHue: number;
  /** Corner radius in rem. */
  radius: number;
}

export const DEFAULT_THEME_PARAMS: ThemeParams = {
  hue: 190,
  chroma: 0.095,
  lightness: 0.48,
  tintHue: 195,
  tintChroma: 0.006,
  crossHue: 155,
  heroLightness: 0.3,
  darkHue: 75,
  radius: 0.75,
};

export const THEME_PRESETS: Record<string, ThemeParams> = {
  "Calm teal": DEFAULT_THEME_PARAMS,
  "Pharmacy green": { hue: 156, chroma: 0.115, lightness: 0.5, tintHue: 155, tintChroma: 0.005, crossHue: 150, heroLightness: 0.3, darkHue: 215, radius: 0.75 },
  "Soft sage": { hue: 150, chroma: 0.06, lightness: 0.5, tintHue: 120, tintChroma: 0.008, crossHue: 145, heroLightness: 0.32, darkHue: 160, radius: 0.75 },
  "Ocean blue": { hue: 245, chroma: 0.13, lightness: 0.5, tintHue: 250, tintChroma: 0.006, crossHue: 155, heroLightness: 0.3, darkHue: 255, radius: 0.75 },
  "Deep indigo": { hue: 272, chroma: 0.15, lightness: 0.5, tintHue: 275, tintChroma: 0.006, crossHue: 155, heroLightness: 0.3, darkHue: 280, radius: 0.75 },
  "Plum": { hue: 335, chroma: 0.12, lightness: 0.5, tintHue: 340, tintChroma: 0.006, crossHue: 155, heroLightness: 0.3, darkHue: 330, radius: 0.75 },
};

const n = (v: number) => String(Math.round(v * 1000) / 1000);
const c = (L: number, C: number, H: number) => `oklch(${n(L)} ${n(C)} ${n(((H % 360) + 360) % 360)})`;

export type TokenMap = Record<string, string>;

export function generateTheme(p: ThemeParams): { light: TokenMap; dark: TokenMap } {
  const tc = p.tintChroma;
  const light: TokenMap = {
    background: c(0.985, tc, p.tintHue),
    foreground: c(0.21, 0.03, p.hue),
    card: c(1, 0, 0),
    "card-foreground": c(0.21, 0.03, p.hue),
    popover: c(1, 0, 0),
    "popover-foreground": c(0.21, 0.03, p.hue),
    primary: c(p.lightness, p.chroma, p.hue),
    "primary-foreground": c(0.99, 0.01, p.hue),
    secondary: c(0.955, 0.015, p.hue),
    "secondary-foreground": c(0.3, 0.05, p.hue),
    muted: c(0.962, tc * 1.6, p.tintHue),
    "muted-foreground": c(0.47, 0.025, p.tintHue),
    accent: c(0.94, p.chroma * 0.35, p.hue),
    "accent-foreground": c(0.3, p.chroma * 0.6, p.hue),
    destructive: c(0.52, 0.2, 27),
    border: c(0.91, tc * 2.4, p.tintHue),
    input: c(0.84, tc * 3, p.tintHue),
    ring: c(0.6, p.chroma * 1.1, p.hue),
    success: c(0.42, 0.11, 152),
    "success-soft": c(0.95, 0.05, 152),
    warning: c(0.42, 0.09, 70),
    "warning-soft": c(0.97, 0.04, 85),
    cross: c(0.7, 0.2, p.crossHue),
    hero: c(p.heroLightness, p.chroma * 0.6, p.hue),
    "hero-foreground": c(0.99, 0.01, p.hue),
    "hero-muted": c(0.86, p.chroma * 0.45, p.hue),
  };
  const dark: TokenMap = {
    background: c(0.205, 0.004, p.darkHue),
    foreground: c(0.95, 0.004, p.darkHue),
    card: c(0.245, 0.004, p.darkHue),
    "card-foreground": c(0.95, 0.004, p.darkHue),
    popover: c(0.27, 0.004, p.darkHue),
    "popover-foreground": c(0.95, 0.004, p.darkHue),
    primary: c(0.78, Math.min(p.chroma + 0.045, 0.2), p.hue),
    "primary-foreground": c(0.2, 0.05, p.hue),
    secondary: c(0.29, 0.004, p.darkHue),
    "secondary-foreground": c(0.94, 0.004, p.darkHue),
    muted: c(0.275, 0.004, p.darkHue),
    "muted-foreground": c(0.73, 0.008, p.darkHue),
    accent: c(0.31, p.chroma * 0.25, p.hue),
    "accent-foreground": c(0.94, 0.04, p.hue),
    destructive: c(0.72, 0.17, 22),
    border: "oklch(1 0 0 / 11%)",
    input: "oklch(1 0 0 / 16%)",
    ring: c(0.7, Math.min(p.chroma * 1.2, 0.2), p.hue),
    success: c(0.83, 0.15, 155),
    "success-soft": c(0.3, 0.06, 155),
    warning: c(0.86, 0.12, 85),
    "warning-soft": c(0.3, 0.05, 80),
    cross: c(0.84, 0.22, p.crossHue),
    hero: c(0.25, p.chroma * 0.45, p.hue),
    "hero-foreground": c(0.98, 0.01, p.hue),
    "hero-muted": c(0.82, 0.05, p.hue),
  };
  return { light, dark };
}

/** The two CSS blocks exactly as they appear in globals.css. */
export function themeToCss(p: ThemeParams): string {
  const { light, dark } = generateTheme(p);
  const lines = (t: TokenMap) => Object.entries(t).map(([k, v]) => `  --${k}: ${v};`).join("\n");
  return `:root {\n  --radius: ${n(p.radius)}rem;\n\n${lines(light)}\n}\n\n.dark {\n${lines(dark)}\n}`;
}
