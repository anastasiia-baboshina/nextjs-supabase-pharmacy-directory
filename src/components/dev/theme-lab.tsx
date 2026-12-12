"use client";

import { Check, Copy, Palette, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { contrastBetween } from "@/lib/color";
import { DEFAULT_THEME_PARAMS, generateTheme, THEME_PRESETS, themeToCss, type ThemeParams } from "@/lib/theme-gen";
import { cn } from "@/lib/utils";

/**
 * DEVELOPMENT ONLY (rendered from layout.tsx when NODE_ENV === "development"; not in the production bundle).
 * Sliders rewrite the colour variables live. "Copy CSS" gives the blocks to paste into globals.css,
 * "Copy numbers" gives the values for DEFAULT_THEME_PARAMS in src/lib/theme-gen.ts.
 */
const STORAGE_KEY = "theme-lab";

const SLIDERS: { key: keyof ThemeParams; label: string; min: number; max: number; step: number; hint: string }[] = [
  { key: "hue", label: "Brand hue", min: 0, max: 360, step: 1, hint: "156 green · 190 teal · 245 blue · 272 indigo" },
  { key: "chroma", label: "Brand intensity", min: 0, max: 0.2, step: 0.005, hint: "0 = grey, higher = more colourful" },
  { key: "lightness", label: "Brand lightness (light)", min: 0.35, max: 0.65, step: 0.005, hint: "lower = darker, better contrast" },
  { key: "tintHue", label: "Page tint hue", min: 0, max: 360, step: 1, hint: "colour of the page background and greys" },
  { key: "tintChroma", label: "Page tint strength", min: 0, max: 0.03, step: 0.001, hint: "0 = neutral grey" },
  { key: "crossHue", label: "Cross glow hue", min: 100, max: 200, step: 1, hint: "the lit pharmacy cross" },
  { key: "heroLightness", label: "Hero band lightness", min: 0.2, max: 0.5, step: 0.005, hint: "the banner on the home page" },
  { key: "darkHue", label: "Dark theme hue", min: 0, max: 360, step: 1, hint: "background of the dark theme" },
  { key: "radius", label: "Corner radius", min: 0, max: 1.5, step: 0.05, hint: "rem" },
];

function Ratio({ label, value }: { label: string; value: number }) {
  const ok = value >= 4.5;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold", ok ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>
      {ok ? <Check className="size-3" /> : <X className="size-3" />}
      {label} {value.toFixed(1)}
    </span>
  );
}

export function ThemeLab() {
  const [open, setOpen] = useState(false);
  const [params, setParams] = useState<ThemeParams>(DEFAULT_THEME_PARAMS);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setParams({ ...DEFAULT_THEME_PARAMS, ...(JSON.parse(saved) as Partial<ThemeParams>) });
    } catch {
      /* ignore broken storage */
    }
  }, []);

  useEffect(() => {
    let el = document.getElementById("theme-lab-style") as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement("style");
      el.id = "theme-lab-style";
      document.head.appendChild(el);
    }
    el.textContent = themeToCss(params);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  }, [params]);

  const checks = useMemo(() => {
    const { light, dark } = generateTheme(params);
    const r = (t: Record<string, string>, fg: string, bg: string) => contrastBetween(t[fg]!, t[bg]!);
    return [
      ["Button (light)", r(light, "primary-foreground", "primary")],
      ["Links (light)", r(light, "primary", "background")],
      ["Button (dark)", r(dark, "primary-foreground", "primary")],
      ["Links (dark)", r(dark, "primary", "background")],
      ["Hero text", r(light, "hero-muted", "hero")],
    ] as const;
  }, [params]);

  async function copy(kind: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="fixed right-4 bottom-4 z-[90] text-sm">
      {open && (
        <div role="dialog" aria-label="Theme lab" className="mb-3 max-h-[80vh] w-80 overflow-y-auto rounded-2xl border bg-popover p-4 text-popover-foreground shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Theme lab <span className="font-normal text-muted-foreground">(dev only)</span></h2>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-accent">
              <X className="size-4" />
            </button>
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {Object.entries(THEME_PRESETS).map(([name, preset]) => (
              <button key={name} type="button" onClick={() => setParams(preset)} className="rounded-full border px-2.5 py-1 text-xs font-semibold hover:bg-accent">
                {name}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {SLIDERS.map((s) => (
              <label key={s.key} className="block">
                <span className="flex justify-between font-semibold">
                  {s.label}
                  <span className="font-mono text-xs text-muted-foreground">{params[s.key]}</span>
                </span>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={params[s.key]}
                  onChange={(e) => setParams((p) => ({ ...p, [s.key]: Number(e.target.value) }))}
                  className="w-full accent-primary"
                />
                <span className="text-xs text-muted-foreground">{s.hint}</span>
              </label>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Contrast checks (need 4.5)">
            {checks.map(([label, v]) => (
              <Ratio key={label} label={label} value={v} />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => setParams(DEFAULT_THEME_PARAMS)} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold hover:bg-accent">
              <RotateCcw className="size-3.5" /> Reset
            </button>
            <button type="button" onClick={() => copy("css", themeToCss(params))} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold hover:bg-accent">
              <Copy className="size-3.5" /> {copied === "css" ? "Copied" : "Copy CSS"}
            </button>
            <button type="button" onClick={() => copy("nums", JSON.stringify(params))} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold hover:bg-accent">
              <Copy className="size-3.5" /> {copied === "nums" ? "Copied" : "Copy numbers"}
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="ml-auto flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 font-semibold text-primary-foreground shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Palette className="size-4" /> Theme lab
      </button>
    </div>
  );
}
