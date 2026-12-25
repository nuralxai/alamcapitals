import { DAY_FACETS, FACES, LINES, SPIRE, band } from "@/lib/tower";

const d = (p: number[][]) => `M${p.map((q) => q.join(" ")).join("L")}`;

/** Merdeka 118 lit at night. The drawing shows first; the canvas takes over once the light show runs. */
export default function TowerLights() {
  return (
    <div className="tower" aria-hidden="true">
      <svg viewBox="58 9 140 308" fill="none" strokeWidth="1.2" strokeLinecap="round" focusable="false">
        {FACES.map((f, i) => <path key={i} d={`${d(f)}Z`} fill={i ? "#0a2a1c" : "#071f13"} />)}
        <path d={`${d(SPIRE)}Z`} fill="#c98f2e" />
        {LINES.flatMap((l, i) => l.slice(1).map((b, k) => <path key={`${i}-${k}`} d={d([l[k], b])} stroke={`rgb(${band((l[k][1] + b[1]) / 2).map(Math.round).join(" ")})`} />))}
      </svg>
      <canvas data-tower="lights" />
    </div>
  );
}

/** Merdeka 118 through a day: sunrise, clouds, sunset, then the city lights. The still drawing shows sunset. */
export function TowerDay() {
  return (
    <div className="tower" aria-hidden="true">
      <svg viewBox="58 9 140 308" preserveAspectRatio="xMidYMax meet" strokeLinejoin="round" focusable="false">
        {DAY_FACETS.map((f, i) => <path key={i} d={`${d(f)}Z`} fill={["#f7b36a", "#c96f4e", "#e8935c", "#8d4a4a"][i % 4]} stroke="#ffe2b0" strokeWidth=".4" />)}
        <path d={`${d(SPIRE)}Z`} fill="#ffe2b0" />
      </svg>
      <canvas data-tower="day" />
    </div>
  );
}
