import type { ReactNode } from "react";
import { PageTitle } from "./heading";

/** Centered message used by 404 and error pages. */
export function StatusMessage({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <PageTitle>{title}</PageTitle>
      {children && <p className="mt-2 text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
