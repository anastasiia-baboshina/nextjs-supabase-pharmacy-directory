"use client";

import { useEffect, useState } from "react";
import { THEME_STORAGE_KEY, type ThemePreference } from "@/design/theme-script";

const ORDER: ThemePreference[] = ["system", "light", "dark"];
const LABEL: Record<ThemePreference, string> = { system: "Auto", light: "Light", dark: "Dark" };

function apply(pref: ThemePreference) {
  const root = document.documentElement;
  if (pref === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", pref);
}

/** Cycles Auto (follow the OS) -> Light -> Dark. The choice is remembered in localStorage. */
export function ThemeToggle() {
  const [pref, setPref] = useState<ThemePreference>("system");

  useEffect(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") setPref(saved);
  }, []);

  function next() {
    const n = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length] as ThemePreference;
    setPref(n);
    if (n === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, n);
    apply(n);
  }

  return (
    <button
      type="button"
      onClick={next}
      aria-label={`Colour theme: ${LABEL[pref]}. Click to change.`}
      className="rounded-md border border-line px-2.5 py-1 text-xs text-muted hover:border-brand"
    >
      Theme: {LABEL[pref]}
    </button>
  );
}
