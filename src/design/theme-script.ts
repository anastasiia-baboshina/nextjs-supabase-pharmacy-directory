export const THEME_STORAGE_KEY = "theme";
export type ThemePreference = "system" | "light" | "dark";

/** Runs before first paint (inline in <head>) so the saved theme never flashes. */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;
