import type { ReactNode } from "react";

export function Hero({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <section className="rounded-xl bg-hero px-6 py-10 text-hero-fg">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-xl text-hero-muted">{subtitle}</p>
      {children && <div className="mt-6 max-w-xl text-fg">{children}</div>}
    </section>
  );
}
