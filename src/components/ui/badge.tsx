import type { ReactNode } from "react";

export type BadgeTone = "success" | "quiet" | "brand";

const tones: Record<BadgeTone, string> = {
  success: "bg-success-soft text-success",
  quiet: "bg-quiet-soft text-quiet",
  brand: "bg-brand-soft text-brand-text",
};

export function Badge({ tone = "quiet", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
