import type { Decorator, Preview } from "@storybook/nextjs-vite";
import "../src/app/globals.css"; // Tailwind + design tokens: the same file the app uses

/** Toolbar switch Light / Dark. The app uses `.dark` on <html> (next-themes); we do the same. */
const withTheme: Decorator = (Story, context) => {
  document.documentElement.classList.toggle("dark", context.globals.theme === "dark");
  return (
    <div className="min-h-24 bg-background p-6 text-foreground">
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
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: { layout: "fullscreen", a11y: { test: "todo" } },
};

export default preview;
