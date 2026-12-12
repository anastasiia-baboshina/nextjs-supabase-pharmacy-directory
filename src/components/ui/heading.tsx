import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl", className)} {...props} />;
}
export function SectionTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("text-xl font-bold tracking-tight", className)} {...props} />;
}
