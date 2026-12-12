import type { ReactNode } from "react";

/** Opens in a new tab safely (no window.opener leak). */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand-text hover:underline">
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
}
