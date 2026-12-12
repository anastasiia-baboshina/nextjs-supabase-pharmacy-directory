/** oklch -> WCAG relative luminance / contrast. Used by the colour tests and the dev Theme lab. */
export function oklchLuminance(L: number, C: number, hueDegrees: number): number {
  const h = (hueDegrees * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v))); // linear sRGB, clipped to gamut
  return 0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!;
}

export function contrastOfLuminances(a: number, b: number): number {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** Parses "oklch(L C H)" (opaque only). */
export function parseOklch(value: string): [number, number, number] {
  const m = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (!m) throw new Error(`not an opaque oklch colour: ${value}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function contrastBetween(fg: string, bg: string): number {
  return contrastOfLuminances(oklchLuminance(...parseOklch(fg)), oklchLuminance(...parseOklch(bg)));
}
