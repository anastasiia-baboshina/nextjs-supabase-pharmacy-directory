import type { Decorator, Preview } from "@storybook/nextjs-vite";
import "../src/app/globals.css"; // Tailwind + design-token CSS variables, same file the app uses

/** Toolbar switch: Light / Dark / Auto. Writes `data-theme` exactly like the app's ThemeToggle does. */
const withTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme as "light" | "dark" | "system";
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  return (
    <div className="min-h-[100px] bg-page p-6 text-fg">
      <Story />
    </div>
  );
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: "Colour theme",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
          { value: "system", title: "Auto (OS)" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: {
    layout: "fullscreen",
    controls: { matchers: { color: /(background|color)$/i } },
    a11y: { test: "todo" },
  },
};

export default preview;
