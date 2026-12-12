import type { ReactNode } from "react";
import { PharmacyCross } from "./pharmacy-cross";
import { PageTitle } from "./heading";

/** Centered message for 404 / error pages. The unlit cross says "closed" without words. */
export function StatusMessage({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <PharmacyCross className="mb-4 size-12" />
      <PageTitle className="text-2xl sm:text-3xl">{title}</PageTitle>
      {children && <p className="mt-2 max-w-md text-muted-foreground">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
