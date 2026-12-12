/** Squares of the cross, in switch-on order (top, left, centre, right, bottom). */
const SQUARES = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 1 },
  { x: 2, y: 1 },
  { x: 1, y: 2 },
];

/** Inline, runs before paint: skip the splash if it was already shown in this browser session. */
export const SPLASH_SEEN_SCRIPT = `try{if(sessionStorage.getItem("splash"))document.documentElement.dataset.splash="seen";else sessionStorage.setItem("splash","1")}catch(e){}`;

/**
 * Loading moment: the pharmacy cross lights up square by square and dissolves into the page.
 * Server-rendered and CSS-only, so it cannot get stuck: see `.splash` in globals.css.
 */
export function IntroSplash() {
  return (
    <div aria-hidden="true" className="splash pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-background">
      <svg viewBox="0 0 156 156" className="splash-cross size-28 sm:size-36">
        {SQUARES.map((s, i) => (
          <rect
            key={i}
            x={s.x * 52 + 3}
            y={s.y * 52 + 3}
            width={46}
            height={46}
            rx={8}
            fill="var(--cross)"
            className="splash-square"
            style={{ animationDelay: `${120 + i * 130}ms` }}
          />
        ))}
      </svg>
    </div>
  );
}
