import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A switch built on a native checkbox: submits with a plain GET form even without JavaScript.
 * The checkbox is visually hidden; the track/thumb react to `peer-checked`.
 */
export function SwitchField({ label, className, ...props }: Omit<ComponentProps<"input">, "type"> & { label: string }) {
  return (
    <label className={cn("group inline-flex cursor-pointer items-center gap-2.5 text-sm select-none", className)}>
      <input type="checkbox" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className="relative h-5 w-9 shrink-0 rounded-full bg-input transition-colors peer-checked:bg-primary peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-background after:shadow-sm after:transition-transform peer-checked:after:translate-x-4 motion-reduce:transition-none motion-reduce:after:transition-none"
      />
      <span>{label}</span>
    </label>
  );
}
