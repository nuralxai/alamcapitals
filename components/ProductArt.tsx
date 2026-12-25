// Animated concept drawings for the product sections. Decorative: no data is implied.
import type { ProductCode } from "@/lib/content";
const d = (s: number) => ({ animationDelay: `${s}s` });

const person = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s})`} fill="currentColor" stroke="none"><circle cy="-46" r="13" /><path d="M-20 20v-30a20 20 0 0 1 40 0v30l-8 4-3 40h-18l-3-40z" /></g>;

export default function ProductArt({ code }: { code: ProductCode }) {
  return (
    <svg className="product-art" viewBox="0 0 520 400" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {code === "tracle" ? <>
        {[0, 1, 2, 3].map((i) => {
          const y = 56 + i * 96, hit = i === 1;
          return <g key={i}>
            <path d={`M218 ${y}C290 ${y} 280 200 340 200`} opacity=".35" />
            <path className="pulse" style={d(i * 0.6)} strokeWidth={hit ? 7 : 4} d={`M218 ${y}C290 ${y} 280 200 340 200`} pathLength={1} />
            <rect x="20" y={y - 36} width="198" height="72" rx="14" fill="currentColor" fillOpacity={hit ? 1 : 0.14} stroke="none" />
            <g style={{ color: hit ? "var(--field)" : "inherit" }} stroke="currentColor"><circle cx="56" cy={y} r="17" fill="currentColor" stroke="none" />
              <path strokeWidth="7" d={`M90 ${y - 10}h${[96, 84, 70, 90][i]}`} /><path strokeWidth="5" opacity=".6" d={`M90 ${y + 12}h${[60, 98, 82, 48][i]}`} /></g>
          </g>;
        })}
        <circle cx="420" cy="200" r="80" opacity=".35" /><circle className="ring" cx="420" cy="200" r="80" strokeWidth="9" pathLength={1} transform="rotate(-90 420 200)" />
        <path strokeWidth="12" d="M388 202l24 24 44-50" />
      </> : null}
      {code === "iqaudi" ? <>
        <path d="M200 190v-54a60 60 0 0 1 120 0v54" strokeWidth="14" /><rect x="168" y="186" width="184" height="142" rx="22" strokeWidth="8" /><circle cx="260" cy="244" r="17" fill="currentColor" stroke="none" /><path d="M260 250v36" strokeWidth="12" />
        <circle cx="260" cy="210" r="176" opacity=".35" /><circle className="ring" cx="260" cy="210" r="176" strokeWidth="7" pathLength={1} transform="rotate(-90 260 210)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <circle key={a} cx={260 + 176 * Math.round(Math.cos(a * Math.PI / 180) * 1e3) / 1e3} cy={210 + 176 * Math.round(Math.sin(a * Math.PI / 180) * 1e3) / 1e3} r="13" fill="currentColor" stroke="none" />)}
      </> : null}
      {code === "dengue" ? <>
        <rect x="60" y="16" width="188" height="368" rx="30" /><path d="M136 36h36" strokeWidth="6" />
        <circle cx="154" cy="148" r="58" opacity=".35" /><circle className="ring" cx="154" cy="148" r="58" strokeWidth="7" pathLength={1} transform="rotate(-90 154 148)" />
        <circle cx="154" cy="134" r="17" fill="currentColor" stroke="none" /><path d="M122 184a32 28 0 0 1 64 0z" fill="currentColor" stroke="none" />
        <path strokeWidth="7" opacity=".6" d="M92 318h90M92 342h56" />
        <path opacity=".3" d="M92 262h36l10-26 16 48 12-36 8 14h330" />
        <path className="wave" strokeWidth="6" pathLength={1} d="M92 262h36l10-26 16 48 12-36 8 14h96l12-60 20 110 16-74 10 24h52l12-60 20 110 16-74 10 24h48" />
      </> : null}
      {code === "video" ? <>
        <path d="M20 60V20h40M460 20h40v40M500 340v40h-40M60 380H20v-40" strokeWidth="5" />
        <path d="M20 300h480M20 300l110-90h260l110 90" opacity=".3" />
        {person(140, 230, 1.35)}{person(278, 200, 0.95)}{person(400, 236, 1.45)}
        {[[96, 140, 88, 186, 0], [246, 134, 64, 138, 1.1], [352, 136, 96, 206, 2.2]].map(([x, y, w, h, t]) => <g key={x} className="lock" style={d(t)} stroke="#fdf032" strokeWidth="5">
          <path d={`M${x} ${y + 22}v-22h22M${x + w - 22} ${y}h22v22M${x + w} ${y + h - 22}v22h-22M${x + 22} ${y + h}h-22v-22`} /></g>)}
        <path className="scanx" d="M40 24v352" stroke="#fdf032" /><circle className="blink" cx="44" cy="44" r="7" fill="#fdf032" stroke="none" />
      </> : null}
      {code === "testing" ? <>
        {Array.from({ length: 24 }).map((_, i) => {
          const x = 24 + (i % 6) * 80, y = 34 + Math.floor(i / 6) * 86, bug = i === 15;
          return <g key={i}><rect x={x} y={y} width="66" height="70" rx="12" opacity=".35" />
            <g className="tick" style={d(i * 0.16)}><rect x={x} y={y} width="66" height="70" rx="12" fill={bug ? "#c40d14" : "currentColor"} stroke="none" />
              <path stroke={bug ? "#fff" : "var(--field)"} strokeWidth="7" d={bug ? `M${x + 23} ${y + 25}l20 20m0-20l-20 20` : `M${x + 19} ${y + 36}l10 11 18-22`} /></g></g>;
        })}
      </> : null}
    </svg>
  );
}
