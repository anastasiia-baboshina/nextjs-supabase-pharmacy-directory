import type { ReactNode } from "react";

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-md border border-warning-line bg-warning-soft p-4 text-warning">
      {children}
    </p>
  );
}
