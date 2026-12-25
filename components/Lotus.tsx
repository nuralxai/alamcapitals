import { DOTS, OVERLAPS, PETALS, PETAL_CLIP, RIBBONS, WORDMARK, ribbonPath } from "@/lib/logo";

/** The ALAM logo as SVG. `id` keeps gradient and clip ids unique per use. */
export default function Lotus({ id, word = false, stem = "#2c6424", className }: { id: string; word?: boolean; stem?: string; className?: string }) {
  const byId = Object.fromEntries(PETALS.map((p) => [p.id, p.d]));
  return (
    <svg className={className} viewBox={word ? "20 15 630 595" : "20 15 630 510"} aria-hidden="true" focusable="false">
      <defs>
        {PETALS.map((p) => (
          <linearGradient key={p.id} id={`${id}-${p.id}`} gradientUnits="userSpaceOnUse" x1={p.base[0]} y1={p.base[1]} x2={p.tip[0]} y2={p.tip[1]}>
            <stop offset="0" stopColor={p.from} /><stop offset="1" stopColor={p.to} />
          </linearGradient>
        ))}
        {OVERLAPS.map(([low]) => low).filter((l, i, a) => a.indexOf(l) === i).map((l) => <clipPath key={l} id={`${id}-c-${l}`}><path d={byId[l]} /></clipPath>)}
        {Object.entries(PETAL_CLIP).map(([k, d]) => <clipPath key={k} id={`${id}-v-${k}`}><path d={d} /></clipPath>)}
      </defs>
      {PETALS.map((p) => <path key={p.id} d={byId[p.id]} fill={`url(#${id}-${p.id})`} clipPath={PETAL_CLIP[p.id] ? `url(#${id}-v-${p.id})` : undefined} />)}
      {OVERLAPS.map(([low, up, c]) => <path key={low + up} d={byId[up]} fill={c} clipPath={`url(#${id}-c-${low})`} />)}
      {DOTS.map((d) => <ellipse key={d.id} rx={d.a} ry={d.b} fill={d.fill} transform={`translate(${d.c[0]} ${d.c[1]}) rotate(${d.ang})`} />)}
      <g fill={stem}>
        {RIBBONS.map((r, i) => <path key={i} d={ribbonPath(r)} />)}
        {word ? <path d={WORDMARK} fillRule="evenodd" /> : null}
      </g>
    </svg>
  );
}
