// One moving scene per industry, in the order of home.industries. Decorative. "f" fills with the line colour.
import type { ReactNode } from "react";
const d = (s: number) => ({ animationDelay: `${s}s` });
const f = { fill: "currentColor", stroke: "none" };

const scenes: ReactNode[] = [
  // Banking: columns, and coins stacking up
  <>
    <path d="M40 120L160 50l120 70zM56 236h208M44 256h232" /><path d="M76 130v96M118 130v96M160 130v96M202 130v96M244 130v96" strokeWidth="12" opacity=".55" /><circle cx="160" cy="92" r="12" {...f} />
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} className="drop" style={d(i * 0.45)} cx="334" cy={246 - i * 22} rx="34" ry="11" {...f} />)}
  </>,
  // Insurance: rain running off an umbrella
  <>
    {[60, 104, 148, 200, 252, 296, 340].map((x, i) => <path key={x} className="rain" style={d((i * 0.37) % 1.2)} d={`M${x} 14v26`} />)}
    <path d="M70 160a130 116 0 0 1 260 0q-32-24-65 0q-32-24-65 0q-32-24-65 0q-32-24-65 0z" fill="currentColor" fillOpacity=".9" /><path d="M200 44V30M200 160v84a20 20 0 0 1-40 0" strokeWidth="7" />
    <circle cx="246" cy="212" r="11" {...f} /><path d="M228 262v-16a18 18 0 0 1 36 0v16z" {...f} /><circle cx="288" cy="228" r="8" {...f} /><path d="M275 262v-10a13 13 0 0 1 26 0v10z" {...f} />
  </>,
  // Healthcare: a beating heart and its trace
  <>
    <path className="beat" d="M200 218C112 160 92 118 112 82c20-34 68-32 88 6 20-38 68-40 88-6 20 36 0 78-88 136z" {...f} />
    <path d="M10 256h380" opacity=".3" /><path className="run" pathLength={1} strokeWidth="6" d="M10 256h90l12-26 20 50 18-70 18 66 12-20h60l12-26 20 50 18-70 18 66 12-20h70" />
    <path className="cut" d="M200 112v52M174 138h52" strokeWidth="14" />
  </>,
  // Government: a domed hall and its flag
  <>
    <path d="M60 254h280M80 234h240M96 234v-70h208v70M128 164a72 66 0 0 1 144 0" /><path d="M118 180v42M150 180v42M182 180v42M218 180v42M250 180v42M282 180v42" strokeWidth="10" opacity=".55" />
    <path d="M200 98V22" strokeWidth="5" /><path className="flag" d="M202 24c20-10 34 10 62 0v36c-28 10-42-10-62 0z" {...f} />
    {[0, 1, 2].map((i) => <circle key={i} className="ripple" style={d(i * 1.1)} cx="200" cy="60" r="120" opacity=".5" />)}
  </>,
  // Manufacturing: a robot arm over a conveyor
  <>
    <path d="M20 236h360" strokeWidth="6" />{[50, 110, 170, 230, 290, 350].map((x) => <circle key={x} cx={x} cy="254" r="10" />)}
    {[0, 1, 2].map((i) => <rect key={i} className="belt" style={d(i * -2)} x="-50" y="194" width="42" height="38" rx="5" {...f} />)}
    <g className="arm"><path d="M300 60L232 104" strokeWidth="16" /><g className="wrist"><path d="M232 104v44" strokeWidth="12" /><path d="M214 166v-18h36v18" strokeWidth="6" /></g><circle cx="232" cy="104" r="13" {...f} /></g><circle cx="300" cy="60" r="20" {...f} /><path d="M300 60V14M270 14h60" strokeWidth="8" />
    <g className="gear"><circle cx="86" cy="86" r="30" strokeWidth="8" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} transform={`rotate(${a} 86 86)`} d="M86 50V38" strokeWidth="13" />)}</g>
  </>,
  // Transportation: a truck under way
  <>
    <path className="road" d="M-40 252h480" strokeWidth="5" strokeDasharray="44 28" /><g className="bob"><rect x="70" y="106" width="170" height="104" rx="10" {...f} /><path d="M252 140h50l34 38v32h-84z" {...f} /><path d="M52 210h296" strokeWidth="6" /></g>
    {[116, 296].map((x) => <g key={x}><circle cx={x} cy="216" r="24" className="tyre" /><path className="spin" d={`M${x - 13} 216h26M${x} 203v26`} strokeWidth="5" /></g>)}
    {[70, 130, 178].map((y, i) => <path key={y} className="wind" style={d(i * 0.4)} d={`M-10 ${y}h60`} />)}
    <path className="run" pathLength={1} strokeWidth="5" d="M60 60C140 10 260 10 344 60" /><circle cx="60" cy="60" r="8" {...f} /><circle cx="344" cy="60" r="8" {...f} />
  </>,
  // Travel: a plane crossing the sun
  <>
    <circle cx="200" cy="150" r="84" fill="currentColor" fillOpacity=".25" stroke="none" /><path className="wave2" d="M-60 246q20-16 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" /><path className="wave2 slow" d="M-60 268q20-16 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" opacity=".5" />
    <g className="fly"><path d="M150 150l108-26c20-4 30 8 14 16l-40 14-46 66-18 4 20-60-42 8-18 22-12 2 10-34z" {...f} /></g>
    {[[40, 74, 0], [270, 60, 1.4]].map(([x, y, t]) => <path key={x} className="cloud" style={d(t)} d={`M${x} ${y}h70a16 16 0 0 0-6-31 26 26 0 0 0-48-4 18 18 0 0 0-16 35z`} />)}
  </>,
  // Technology and telecoms: a mast sending signals to its network
  <>
    <path d="M200 92L156 256M200 92l44 164M186 146h28M176 184h48M166 222h68M186 146l38 38M214 146l-38 38M176 184l58 38M224 184l-58 38" /><circle cx="200" cy="82" r="12" {...f} />
    {[0, 1, 2, 3].map((i) => <circle key={i} className="ripple" style={d(i * 0.8)} cx="200" cy="82" r="150" />)}
    {[[48, 200], [352, 180], [72, 60], [336, 52]].map(([x, y], i) => <g key={x}><path className="run" style={d(i * 0.5)} pathLength={1} d={`M200 82L${x} ${y}`} strokeWidth="5" /><rect x={x - 15} y={y - 22} width="30" height="44" rx="6" {...f} /></g>)}
  </>,
];
export default function IndustryArt({ i }: { i: number }) {
  return <svg className="scene-art" viewBox="0 0 400 290" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{scenes[i]}</svg>;
}
