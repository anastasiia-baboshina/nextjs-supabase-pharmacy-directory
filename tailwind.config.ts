import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import { TOKEN_NAMES, cssVar, darkTheme, lightTheme, themeToCssVars } from "./src/design/tokens";

// Semantic colour utilities generated from the tokens: bg-surface, text-muted, border-line, ...
const colors = Object.fromEntries(
  TOKEN_NAMES.map((n) => [n, `rgb(var(${cssVar(n)}) / <alpha-value>)`]),
);

export default {
  content: ["./src/**/*.{ts,tsx}", "./.storybook/**/*.{ts,tsx}"],
  theme: { extend: { colors } },
  plugins: [
    // Themes: light by default, dark when the OS asks for it, and an explicit data-theme wins over both.
    plugin(({ addBase }) => {
      addBase({
        ":root": themeToCssVars(lightTheme),
        '[data-theme="dark"]': themeToCssVars(darkTheme),
        "@media (prefers-color-scheme: dark)": { ':root:not([data-theme="light"])': themeToCssVars(darkTheme) },
        body: { colorScheme: "light" },
        '[data-theme="dark"] body': { colorScheme: "dark" },
      });
    }),
  ],
} satisfies Config;
