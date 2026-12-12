import type { ReactNode } from "react";

export function Card({ as: Tag = "div", children }: { as?: "div" | "li" | "section"; children: ReactNode }) {
  return <Tag className="rounded-lg border border-line bg-surface p-4 shadow-sm">{children}</Tag>;
}
