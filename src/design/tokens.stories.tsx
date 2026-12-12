import type { Meta, StoryObj } from "@storybook/nextjs-vite";

const TOKENS = [
  "background", "foreground", "card", "primary", "primary-foreground", "secondary", "muted", "muted-foreground",
  "accent", "destructive", "border", "input", "ring", "success", "success-soft", "warning", "warning-soft", "cross", "hero",
];

/** Reads the live CSS variables, so it always matches globals.css. Flip the theme in the toolbar. */
function Swatches() {
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-muted-foreground">
        The only colours components may use (Tailwind classes such as <code>bg-card</code>, <code>text-muted-foreground</code>). Defined once in{" "}
        <code>src/app/globals.css</code> for light and dark; contrast is tested.
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TOKENS.map((t) => (
          <li key={t} className="overflow-hidden rounded-xl border bg-card text-sm">
            <div className="h-14 border-b" style={{ background: `var(--${t})` }} />
            <p className="p-2 font-mono text-xs">{t}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const meta = { title: "Design/Colour tokens", component: Swatches } satisfies Meta<typeof Swatches>;
export default meta;

export const AllTokens: StoryObj<typeof meta> = {};
