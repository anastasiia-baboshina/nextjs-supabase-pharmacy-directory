import Link from "next/link";
import { ENGLAND_BOUNDS, type DensityCell } from "@/services/density";

export interface MapCity {
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
}

/** Where each label sits so neighbouring cities do not collide (the biggest cities are close together). */
const LABEL_SIDE: Record<string, "left" | "right" | "top" | "bottom"> = {
  london: "left",
  birmingham: "left",
  manchester: "top",
  liverpool: "left",
  leeds: "top",
  sheffield: "right",
  nottingham: "right",
  leicester: "bottom",
  bristol: "left",
  "newcastle-upon-tyne": "top",
  carlisle: "left",
  norwich: "bottom",
  brighton: "bottom",
  plymouth: "left",
};

const REF_LAT = 52.5;
const SCALE = 60; // viewBox units per degree of latitude
const KX = Math.cos((REF_LAT * Math.PI) / 180);
const W = (ENGLAND_BOUNDS.east - ENGLAND_BOUNDS.west) * KX * SCALE;
const H = (ENGLAND_BOUNDS.north - ENGLAND_BOUNDS.south) * SCALE;
const project = (lat: number, lng: number) => ({ x: (lng - ENGLAND_BOUNDS.west) * KX * SCALE, y: (ENGLAND_BOUNDS.north - lat) * SCALE });

/**
 * England drawn from the data itself: one dot per patch of land, sized by how many pharmacies are in it.
 * The biggest cities are lit crosses and link to their area page. Server-rendered SVG, no JavaScript.
 */
export function EnglandMap({ cells, cities }: { cells: DensityCell[]; cities: MapCity[] }) {
  const max = Math.max(1, ...cells.map((c) => c.count));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of England where each dot is a patch of land and its size shows how many NHS pharmacies are there" className="mx-auto h-auto max-h-[52vh] w-full lg:max-h-none">
      <g className="text-primary">
        {cells.map((c, i) => {
          const { x, y } = project(c.latitude, c.longitude);
          const r = 1.2 + 3.6 * Math.sqrt(c.count / max);
          return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill="currentColor" opacity={0.28 + 0.5 * Math.sqrt(c.count / max)} />;
        })}
      </g>
      {cities.map((c) => {
        const { x, y } = project(c.latitude, c.longitude);
        const side = LABEL_SIDE[c.slug] ?? "right";
        const label = {
          left: { x: -13, y: 4, anchor: "end" },
          right: { x: 13, y: 4, anchor: "start" },
          top: { x: 0, y: -14, anchor: "middle" },
          bottom: { x: 0, y: 22, anchor: "middle" },
        }[side];
        return (
          <Link key={c.slug} href={`/area/${c.slug}`} className="group outline-none">
            <title>{`Pharmacies in ${c.name}`}</title>
            <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
              <path d="M-3 -9h6v6h6v6h-6v6h-6v-6h-6v-6h6z" transform="scale(0.8)" className="fill-cross stroke-background" strokeWidth={1.4} />
              <text x={label.x} y={label.y} textAnchor={label.anchor as "start"} className="fill-foreground text-[11px] font-bold group-hover:underline group-focus-visible:underline" paintOrder="stroke" stroke="var(--background)" strokeWidth={3.5} strokeLinejoin="round">
                {c.name.replace(/ upon .*/i, "")}
              </text>
            </g>
          </Link>
        );
      })}
    </svg>
  );
}
