import type { ReactNode } from "react";

/** A bordered grid of label/value pairs (`<dl>`). */
export function FieldList({ children }: { children: ReactNode }) {
  return <dl className="grid gap-4 rounded-lg border border-line bg-surface p-5 sm:grid-cols-2">{children}</dl>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-faint">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}
