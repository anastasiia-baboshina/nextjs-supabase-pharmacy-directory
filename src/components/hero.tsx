import type { ReactNode } from "react";

/** The cross is five squares that switch on one after another, once, when the page loads. */
const SQUARES: { x: number; y: number }[] = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 1 },
  { x: 2, y: 1 },
  { x: 1, y: 2 },
];

function SignCross() {
  return (
    <svg viewBox="0 0 156 156" aria-hidden="true" className="size-full">
      {SQUARES.map((s, i) => (
        <rect
          key={i}
          x={s.x * 52 + 3}
          y={s.y * 52 + 3}
          width={46}
          height={46}
          rx={8}
          fill="var(--cross)"
          className="animate-cross-on"
          style={{ animationDelay: `${150 + i * 140}ms` }}
        />
      ))}
    </svg>
  );
}

export function Hero({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-hero px-6 py-10 text-hero-foreground sm:px-10 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute top-8 right-8 hidden size-44 sm:block lg:size-56 lg:right-16">
        <SignCross />
      </div>
      <div className="relative max-w-xl">
        <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg text-hero-muted">{subtitle}</p>
      </div>
      {children && <div className="relative mt-8 max-w-xl rounded-2xl bg-card p-3 text-card-foreground shadow-xl sm:p-4">{children}</div>}
    </section>
  );
}
