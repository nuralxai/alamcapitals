// The AI mind behind the Home statement: a head drawn as a mesh, a neural network inside it, and data lines that feed it.
// `mind()` gives the particle shape its points; `mindLines()` gives the engine the connections between them.
type P = [number, number, number];
type Edge = { a: P; b: P; c: P; d: P; u: number; v: number; phase: number; kind: number; fa: number; fb: number };
export type Mind = { skin: P[]; brain: P[]; edges: Edge[] };

const PETALS: P[] = [[0.18, 0.48, 0.94], [0.36, 0.79, 0.25], [0.99, 0.94, 0.2], [1, 0.62, 0.1], [0.98, 0.16, 0.13]];
const SKY: P = [0.44, 0.72, 1], MINT: P = [0.45, 0.92, 0.62];
const lerp = (a: P, b: P, t: number) => a.map((c, i) => c + (b[i] - c) * t) as P;
export const petal = (t: number): P => { const x = Math.max(0, Math.min(3.999, t * 4)), i = Math.floor(x); return lerp(PETALS[i], PETALS[i + 1], x - i); };
/** Skin colour of the mesh, cool at the neck and fresh green at the crown. */
export const skinTone = (p: P) => lerp(SKY, MINT, Math.max(0, Math.min(1, (p[1] + 1.1) / 2.2)));

/** Side view of the head, facing left, from the crown round by the face, neck and nape. */
const PROFILE: [number, number][] = [
  [0.15, 1.24], [-0.25, 1.19], [-0.55, 1.03], [-0.74, 0.79], [-0.82, 0.53], [-0.83, 0.36], [-0.77, 0.24], [-0.85, 0.08], [-0.97, -0.1], [-0.96, -0.17], [-0.84, -0.22],
  [-0.85, -0.29], [-0.9, -0.36], [-0.83, -0.42], [-0.88, -0.49], [-0.8, -0.57], [-0.82, -0.67], [-0.77, -0.79], [-0.6, -0.86], [-0.3, -0.76], [-0.16, -0.86], [-0.14, -1.25],
  [0.62, -1.25], [0.54, -0.85], [0.62, -0.48], [0.8, -0.1], [0.9, 0.3], [0.85, 0.72], [0.65, 1.02], [0.42, 1.18],
];
const OUTLINE: [number, number][] = PROFILE.flatMap((_, i) => {
  const n = PROFILE.length, [a, b, c, d] = [-1, 0, 1, 2].map((k) => PROFILE[(i + k + n) % n]);
  return Array.from({ length: 6 }, (_, s) => { const t = s / 6; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)) as [number, number]; });
});
function inside(x: number, y: number) {
  let r = false; for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) { const [a, b] = OUTLINE[i], [c, d] = OUTLINE[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) r = !r; } return r;
}
const rim = (x: number, y: number) => OUTLINE.reduce((m, [a, b]) => Math.min(m, Math.hypot(a - x, b - y)), 9);
/** Half the head's thickness at a point of the side view. */
const half = (x: number, y: number) => (y < -0.8 ? 0.34 : 0.58) * Math.sqrt(1 - (1 - Math.min(1, rim(x, y) / 0.62)) ** 2);

let made: Mind | undefined;
export function mind(): Mind {
  if (made) return made;
  let s = 20261225; const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const scatter = (n: number, gap: number, make: () => P | null, out: P[] = []) => { for (let k = 0; k < 9000 && out.length < n; k++) { const p = make(); if (p && out.every((q) => dist(p, q) > gap)) out.push(p); } return out; };
  const edges: Edge[] = [];
  const join = (pts: P[], links: number, far: number, colour: (p: P) => P, kind: number) => {
    const done = new Set<number>();
    pts.forEach((p, i) => pts.map((q, j) => [dist(p, q), j]).filter(([d, j]) => j !== i && d < far).sort((a, b) => a[0] - b[0]).slice(0, links).forEach(([, j]) => {
      const key = Math.min(i, j) * 4096 + Math.max(i, j); if (done.has(key)) return; done.add(key);
      edges.push({ a: p, b: pts[j], c: colour(p), d: colour(pts[j]), u: 0, v: 1, phase: r(), kind, fa: 0, fb: 0 });
    }));
  };
  // Skin: the outline itself, then both cheeks.
  const edge = OUTLINE.filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y, 0] as P);
  const skin = scatter(330, 0.125, () => { const x = -1 + r() * 1.95, y = -1.22 + r() * 2.44; return inside(x, y) && rim(x, y) > 0.05 ? [x, y, half(x, y) * (r() < 0.62 ? 1 : -1)] : null; }, edge.slice());
  join(skin, 4, 0.42, skinTone, 0);
  OUTLINE.forEach(([x, y], i) => { const [q, w] = OUTLINE[(i + 1) % OUTLINE.length]; if (y > -1.2 || w > -1.2) { const c = skinTone([x, y, 0]); edges.push({ a: [x, y, 0], b: [q, w, 0], c, d: c, u: i / OUTLINE.length, v: (i + 1) / OUTLINE.length, phase: 0, kind: 1, fa: 0, fb: 0 }); } });
  // Neural network, in petal colours from front to back.
  const brain = scatter(120, 0.115, () => { const a = r() * 2 - 1, b = r() * 2 - 1, c = r() * 2 - 1, l = a * a + b * b + c * c; return l < 1 && (l > 0.35 || r() < 0.4) ? [0.06 + a * 0.66, 0.52 + b * 0.48, c * 0.4] : null; });
  const tone = (p: P) => petal((p[0] + 0.6) / 1.3);
  join(brain, 4, 0.5, tone, 2);
  // Data lines: along the floor from both sides, up through the neck, into the network.
  for (let j = 0; j < 22; j++) {
    const left = j < 16, k = left ? j : j - 16, side = left ? -1 : 1, y0 = -1.2 - (k / (left ? 16 : 6)) * 0.42, neck = left ? -0.06 + k * 0.026 : 0.36 + k * 0.03, z = (r() - 0.5) * 0.3, bend = 0.12 + r() * 0.16;
    const x1 = side * (3.4 + r() * 1.2), x2 = side * (1.3 + r() * 1.4), up = left && k < 6 ? bend : bend * 0.5, end = brain[Math.floor(r() * brain.length)], turn = neck + side * (0.1 + (y0 + 1.6) * -0.1);
    const path: P[] = [[side * 5.6, y0 - up, 0], [x1, y0 - up, 0], [x1 - side * up, y0, 0], [x2, y0, 0], [turn, y0, z * 0.4], [neck, y0 + 0.14, z], [neck + 0.02, -0.75, z], [neck * 0.7 + 0.02, 0.02, z], end];
    const fix = [1, 1, 1, 1, 0.8, 0.5, 0, 0, 0], c = petal(k / (left ? 15 : 5)), len = path.map((p, i) => (i ? dist(p, path[i - 1]) : 0)); let u = 0; const phase = r();
    for (let i = 1; i < path.length; i++) { edges.push({ a: path[i - 1], b: path[i], c, d: c, u, v: u + len[i], phase, kind: 3, fa: fix[i - 1], fb: fix[i] }); u += len[i]; }
    if (r() < 0.8) { const bx = x2 + side * r() * 0.8, l = 0.09 + r() * 0.12; edges.push({ a: [bx, y0, 0], b: [bx - side * l, y0 + l, 0], c, d: c, u: 0, v: l, phase, kind: 3, fa: 1, fb: 1 }, { a: [bx - side * l, y0 + l, 0], b: [bx - side * (l + 0.25), y0 + l, 0], c, d: c, u: l, v: l + 0.25, phase, kind: 3, fa: 1, fb: 1 }); }
  }
  return (made = { skin, brain, edges });
}

/** Floats per vertex: a3, b3, colour3, u, phase, kind, end, side, fixed a, fixed b. */
export const LINE_STRIDE = 16;
export function mindLines(): Float32Array {
  const E = mind().edges, out = new Float32Array(E.length * 6 * LINE_STRIDE); let o = 0;
  for (const e of E) for (const [end, side] of [[0, -1], [1, -1], [0, 1], [0, 1], [1, -1], [1, 1]]) { out.set([...e.a, ...e.b, ...(end ? e.d : e.c), end ? e.v : e.u, e.phase, e.kind, end, side, e.fa, e.fb], o); o += LINE_STRIDE; }
  return out;
}

export const LINE_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec3 aC; layout(location=3) in vec4 aK; layout(location=4) in vec3 aS;
uniform float uUnit,uDpr; uniform vec2 uRes,uAt,uRot,uMouse; out vec3 vC; out vec3 vK; out vec2 vS; out float vN;
mat3 R(vec2 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y);return mat3(1.,0.,0.,0.,a,b,0.,-b,a)*mat3(c,0.,-d,0.,1.,0.,d,0.,c);}
vec3 at(vec3 p,float f){vec3 q=R(uRot*(1.-f))*p;float k=4.2/(4.2-q.z);return vec3(vec2(uAt.x*uRes.x,(1.-uAt.y)*uRes.y)+q.xy*k*uUnit,q.z);}
void main(){
  vec3 a=at(aA,aS.y),b=at(aB,aS.z),q=mix(a,b,aK.w); vec2 d=normalize(b.xy-a.xy+1e-4); float w=3.6*uDpr;
  q.xy+=vec2(-d.y,d.x)*aS.x*w+d*(aK.w*2.-1.)*uDpr*.5;
  gl_Position=vec4(q.xy/uRes*2.-1.,0.,1.); vC=aC; vK=aK.xyz; vS=vec2(aS.x,mix(aA.y,aB.y,aK.w));
  float m=length(q.xy-uMouse)/(uRes.y*.2); vN=(smoothstep(-.75,.45,q.z)*.75+.25)*(1.+1.6*exp(-m*m));
}`;
/* kind: 0 skin, 1 outline, 2 network, 3 data line */
export const LINE_FRAG = `#version 300 es
precision highp float; in vec3 vC; in vec3 vK; in vec2 vS; in float vN; uniform float uTime,uAlpha,uNarrow; out vec4 o;
void main(){
  float d=abs(vS.x)*3.6,core=smoothstep(1.1,.2,d),halo=exp(-d*d*.35),u=vK.x,ph=vK.y,k=vK.z,line,hot;
  if(k<.5){ line=.13; hot=.9*pow(fract(u*.12+ph-uTime*.09),40.); }
  else if(k<1.5){ line=.5; hot=1.2*pow(fract(u*2.-uTime*.16),16.); }
  else if(k<2.5){ line=.26; hot=2.2*pow(fract(ph-u*.16+uTime*.23),14.); }
  else { line=.17*mix(1.,.5,uNarrow); hot=2.*pow(fract(u*.26+ph-uTime*.3),22.); }
  float scan=exp(-pow((vS.y-(1.5-mod(uTime*.42,3.4)))*7.,2.))*step(k,2.5)*.55;
  float v=(core*(line+scan*.6)+hot*(core+halo*.45)+halo*scan*.12)*vN*uAlpha;
  o=vec4(mix(vC,vec3(1.),min(.7,hot*.35))*v,0.);
}`;
