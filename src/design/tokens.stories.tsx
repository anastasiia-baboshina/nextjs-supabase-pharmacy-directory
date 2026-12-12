import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CONTRAST_PAIRS, TOKEN_NAMES, contrastRatio, cssVar, themes } from "./tokens";

/** Every colour in the app, read from src/design/tokens.ts. Switch the theme in the toolbar. */
function Swatches() {
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-sm text-muted">
        These are the only colours components may use, via Tailwind classes such as <code>bg-surface</code>, <code>text-muted</code>,{" "}
        <code>border-line</code>. Defined once in <code>src/design/tokens.ts</code> for both light and dark themes.
      </p>
      <table className="w-full max-w-3xl border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-faint">
            <th className="py-2">Token</th>
            <th>Swatch (current theme)</th>
            <th>Light</th>
            <th>Dark</th>
          </tr>
        </thead>
        <tbody>
          {TOKEN_NAMES.map((name) => (
            <tr key={name} className="border-b border-line">
              <td className="py-2 font-mono">{name}</td>
              <td>
                <span className="inline-block h-6 w-16 rounded border border-line" style={{ background: `rgb(var(${cssVar(name)}))` }} />
              </td>
              <td className="font-mono text-xs text-muted">{themes.light[name]}</td>
              <td className="font-mono text-xs text-muted">{themes.dark[name]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="text-lg font-semibold">Text / background pairs (WCAG AA needs 4.5)</h2>
      <table className="w-full max-w-3xl border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-faint">
            <th className="py-2">Text on background</th>
            <th>Sample</th>
            <th>Light</th>
            <th>Dark</th>
          </tr>
        </thead>
        <tbody>
          {CONTRAST_PAIRS.map(([fg, bg]) => (
            <tr key={`${fg}-${bg}`} className="border-b border-line">
              <td className="py-2 font-mono">
                {fg} on {bg}
              </td>
              <td>
                <span className="rounded px-2 py-0.5" style={{ color: `rgb(var(${cssVar(fg)}))`, background: `rgb(var(${cssVar(bg)}))` }}>
                  Open now
                </span>
              </td>
              <td className="font-mono text-xs">{contrastRatio(themes.light[fg], themes.light[bg]).toFixed(1)}</td>
              <td className="font-mono text-xs">{contrastRatio(themes.dark[fg], themes.dark[bg]).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const meta = { title: "Design/Colour tokens", component: Swatches } satisfies Meta<typeof Swatches>;
export default meta;

export const AllTokens: StoryObj<typeof meta> = {};
