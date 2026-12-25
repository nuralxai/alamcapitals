// Small looping drawings, one per service line. Decorative: always aria-hidden.
import type { ReactNode } from "react";
const d = (s: number) => ({ animationDelay: `${s}s` });

const art: Record<string, ReactNode> = {
  "cloud-migration": <>
    <path className="draw" d="M70 104a30 30 0 0 1 4-60 42 42 0 0 1 80-6 34 34 0 0 1 18 66z" />
    {[90, 122, 154].map((x, i) => <g key={x}><path d={`M${x} 178v-52`} opacity=".35" /><path className="rise" style={d(i * 0.5)} d={`M${x - 8} 134l8-9 8 9`} /><rect x={x - 11} y="170" width="22" height="14" rx="3" fill="currentColor" stroke="none" /></g>)}
  </>,
  "software-engineering": <>
    <rect x="30" y="30" width="180" height="140" rx="12" /><path d="M30 56h180" />
    {[[48, 60, 0], [66, 92, 1], [66, 64, 2], [84, 78, 3], [48, 46, 4]].map(([x, w, i]) => <path key={i} className="type" style={d(i * 0.45)} strokeWidth="6" d={`M${x} ${76 + i * 18}h${w}`} pathLength={1} />)}
    <circle cx="46" cy="43" r="4" fill="currentColor" stroke="none" /><circle cx="60" cy="43" r="4" fill="currentColor" stroke="none" opacity=".5" />
  </>,
  "emerging-technology": <>
    {[[50, 60], [50, 140]].flatMap(([x, y]) => [[120, 36], [120, 100], [120, 164]].map(([a, b]) => <path key={`${y}${b}`} d={`M${x} ${y}L${a} ${b}`} opacity=".45" />))}
    {[36, 100, 164].map((b, i) => <g key={b}><path d={`M120 ${b}L192 100`} opacity=".45" /><path className="pulse" style={d(i * 0.35)} strokeWidth="5" d={`M50 ${i === 2 ? 140 : 60}L120 ${b}L192 100`} pathLength={1} /></g>)}
    {[[50, 60, 9], [50, 140, 9], [120, 36, 11], [120, 100, 11], [120, 164, 11], [192, 100, 17]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />)}
  </>,
  "cyber-security": <>
    <path className="draw" d="M120 22l66 22v52c0 44-30 70-66 84-36-14-66-40-66-84V44z" />
    <circle cx="120" cy="98" r="40" opacity=".4" /><circle cx="120" cy="98" r="22" opacity=".4" />
    <path className="sweep" d="M120 98V58a40 40 0 0 1 28 12z" fill="currentColor" stroke="none" />
    <circle className="blink" cx="140" cy="86" r="5" fill="currentColor" stroke="none" />
  </>,
  "project-management": <>
    <path d="M36 26v148h176" opacity=".5" />
    {[[50, 62], [84, 58], [106, 74], [150, 52]].map(([x, w], i) => <path key={x} className="type" style={d(i * 0.5)} strokeWidth="14" d={`M${x} ${48 + i * 34}h${w}`} pathLength={1} />)}
    <path className="scan" d="M52 26v148" strokeDasharray="4 6" />
  </>,
  "managed-it": <>
    <circle cx="120" cy="100" r="76" opacity=".35" /><circle cx="120" cy="100" r="46" opacity=".35" />
    <g className="orbit">{[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a} 120 100) translate(120 24)`}><circle r="11" fill="currentColor" stroke="none" /></g>)}</g>
    <g className="orbit back">{[60, 180, 300].map((a) => <circle key={a} transform={`rotate(${a} 120 100) translate(120 54)`} r="7" fill="currentColor" stroke="none" />)}</g>
    <circle cx="120" cy="90" r="11" fill="currentColor" stroke="none" /><path d="M100 122a20 18 0 0 1 40 0z" fill="currentColor" stroke="none" />
  </>,
  "forward-deployed-engineering": <>
    <rect x="28" y="62" width="70" height="76" rx="10" /><rect x="142" y="62" width="70" height="76" rx="10" />
    <path d="M98 100h44" opacity=".4" /><path className="pulse" strokeWidth="6" d="M44 100H196" pathLength={1} />
    <path d="M44 84h34M44 116h22M160 84h34M160 116h22" opacity=".7" /><path className="rise" d="M112 60l8-9 8 9" /><path className="rise" style={d(0.8)} d="M112 160l8-9 8 9" />
  </>,
};

export default function Glyph({ name }: { name: string }) {
  return <svg className="glyph" viewBox="0 0 240 200" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{art[name]}</svg>;
}
