// ALAM motion engine: one field of light behind the whole site that takes a new
// form for each section, plus the scroll and pointer behaviour. No dependencies.
//
// Markup it reads:
//   <canvas data-field>            the fixed background canvas
//   <section data-scene="lotus">   a see-through section and the scene it shows
//   <… data-mark>                scenes inside show a faint, breathing logo behind their own form
//   <… data-progress>              receives --p, 0 to 1, as it crosses the viewport
//   <section data-tour>         turns the globe from office to office (see tour.ts)
//   <ul data-charge>               pointing at an item pulses the scene's form
//   <nav data-spy>                 its #links get class "on" for the section in view
//   <button data-motion-toggle>    pauses or resumes all motion
import { Horizon } from "./horizon";
import { LINE_FRAG, LINE_STRIDE, LINE_VERT, mindLines } from "./mind";
import { project, tour } from "./tour";
import { Tower } from "./tower";
import { build, lotusMesh, MESH_STRIDE, sph, type ShapeName, type ServiceShape } from "./shapes";

type Scene = {
  shape: ShapeName;
  /** Centre as a fraction of the viewport and size of one model unit in px: [wide, narrow]. */
  at: (w: number, h: number, wide: boolean) => [number, number, number];
  rot: (t: number) => [number, number];
  mesh?: number; net?: number; wave?: number; signal?: number; globe?: number; gain?: number;
  /** 1: `at` is where the tour's focus sits, not the centre of the globe. */
  tour?: number;
  /** Colour of the light behind a service, and how much it takes over the aurora. */
  tint?: [number, number, number, number];
  /** Aurora position and strength. */
  glow: [number, number, number];
};
const sway = (t: number): [number, number] => [Math.sin(t * 0.37) * 0.07, Math.sin(t * 0.5) * 0.3];
const right = (k: number) => (w: number, h: number, wide: boolean): [number, number, number] =>
  wide ? [0.73, 0.52, Math.min(w * 0.17, h * 0.36) * k] : [0.5, 0.29, Math.min(w * 0.3, h * 0.17) * k];

const SCENES: Record<string, Scene> = {
  lotus: { shape: "lotus", at: right(1), rot: sway, mesh: 1, glow: [0.72, 0.5, 1] },
  "lotus-center": { shape: "lotus", at: (w, h) => [0.5, 0.34, Math.min(w * 0.3, h * 0.21)], rot: sway, mesh: 1, glow: [0.5, 0.35, 1] },
  wave: { shape: "wave", at: (w, h) => [0.5, 0.86, Math.max(w * 0.17, h * 0.2)], rot: (t) => [0.42, Math.sin(t * 0.1) * 0.12], wave: 1, gain: 1.9, glow: [0.5, 1.05, 0.8] },
  mind: { shape: "mind", at: (w, h, wide) => (wide ? [0.785, 0.5, Math.min(w * 0.17, h * 0.3)] : [0.5, 0.27, Math.min(w * 0.32, h * 0.135)]), rot: (t) => [0.04 + Math.sin(t * 0.31) * 0.03, 0.12 + Math.sin(t * 0.36) * 0.26], net: 1, gain: 1.15, glow: [0.78, 0.45, 0.95] },
  helix: { shape: "helix", at: (w, h, wide) => (wide ? [0.76, 0.5, Math.min(w * 0.165, h * 0.42)] : [0.5, 0.25, w * 0.27]), rot: (t) => [t * 0.35, 0.35], gain: 1.3, glow: [0.75, 0.45, 0.8] },
  strands: { shape: "helix", at: (w, h, wide) => [0.5, 0.56, wide ? w * 0.27 : w * 0.42], rot: (t) => [t * 0.22, Math.sin(t * 0.13) * 0.16], gain: 1.5, glow: [0.5, 0.6, 0.9] },
  network: { shape: "network", at: right(0.95), rot: (t) => [Math.sin(t * 0.2) * 0.25, 0.5 + Math.sin(t * 0.23) * 0.5], gain: 1.4, glow: [0.75, 0.45, 0.8] },
  globe: { shape: "globe", at: right(1.05), rot: (t) => [0.32, -1.25 + Math.sin(t * 0.18) * 0.2], globe: 1, gain: 1.5, glow: [0.72, 0.5, 0.8] },
  presence: { shape: "hubs", at: (w, h, wide) => tour.at(w, h, wide), rot: (t) => tour.rot(t), globe: 1, tour: 1, gain: 1.5, glow: [0.67, 0.5, 0.9] },
  signal: { shape: "signal", at: (w, h, wide) => (wide ? [0.77, 0.52, Math.min(w * 0.095, h * 0.2)] : [0.5, 0.26, w * 0.16]), rot: (t) => [0.75, t * 0.08], signal: 1, gain: 1.3, glow: [0.72, 0.5, 0.8] },
};

// Services and products: each takes its own form in its own petal colour, on alternating sides.
const service = (shape: ServiceShape, k: number, left: boolean, tint: [number, number, number], rot: Scene["rot"], gain = 1.3): Scene => ({
  shape, rot, gain, tint: [...tint, 0.85], glow: [left ? 0.26 : 0.74, 0.5, 1],
  at: (w, h, wide) => (wide ? [left ? 0.265 : 0.735, 0.52, Math.min(w * 0.168, h * 0.31) * k] : [0.5, 0.27, Math.min(w * 0.3, h * 0.145) * k]),
});
const rock = (a: number, s = 0.4, x = 0.1, y = 0): Scene["rot"] => (t) => [x + Math.sin(t * s * 0.8) * 0.06, y + Math.sin(t * s) * a];
Object.assign(SCENES, {
  cloud: service("cloud", 1, false, [0.03, 0.16, 0.5], rock(0.4, 0.4, 0.12)),
  brain: service("brain", 1, true, [0.36, 0.2, 0.0], (t) => [0.14, t * 0.24]),
  code: service("code", 0.98, false, [0.03, 0.3, 0.05], rock(0.3, 0.45, 0.06)),
  shield: service("shield", 0.95, true, [0.42, 0.03, 0.03], rock(0.55, 0.5, 0.05)),
  plan: service("plan", 0.9, false, [0.36, 0.16, 0.0], rock(0.3, 0.35, 0.2, -0.3)),
  links: service("links", 0.98, true, [0.06, 0.26, 0.09], (t) => [0.5 + Math.sin(t * 0.3) * 0.2, t * 0.28]),
  orbits: service("orbits", 0.98, false, [0.04, 0.14, 0.46], (t) => [0.2 + Math.sin(t * 0.2) * 0.15, t * 0.22]),
  // Products.
  crowd: service("crowd", 0.9, false, [0.03, 0.16, 0.5], rock(0.35, 0.4, 0.06)),
  vault: service("vault", 0.9, true, [0.36, 0.2, 0.0], (t) => [0.42 + Math.sin(t * 0.3) * 0.08, Math.sin(t * 0.32) * 0.7], 1.35),
  vitals: service("vitals", 0.92, false, [0.42, 0.03, 0.03], rock(0.4, 0.45, 0.04)),
  vision: service("vision", 0.88, true, [0.05, 0.28, 0.08], rock(0.4, 0.35, 0.18, -0.1)),
  suite: service("suite", 0.95, false, [0.36, 0.16, 0.0], (t) => [0.5, t * 0.3]),
  // About us.
  skyline: service("skyline", 0.92, false, [0.05, 0.2, 0.2], rock(0.5, 0.3, 0.1)),
  eye: service("eye", 0.92, true, [0.34, 0.22, 0.0], rock(0.35, 0.4, 0)),
  summit: service("summit", 0.92, false, [0.05, 0.28, 0.08], (t) => [0.32 + Math.sin(t * 0.3) * 0.06, t * 0.16]),
  group: service("group", 0.95, true, [0.04, 0.14, 0.46], (t) => [0.42 + Math.sin(t * 0.25) * 0.1, t * 0.26]),
  gem: service("gem", 0.95, false, [0.34, 0.12, 0.03], (t) => [0.22 + Math.sin(t * 0.3) * 0.1, t * 0.3]),
  // Research.
  reach: { shape: "reach", at: (w, h, wide) => (wide ? [0.765, 0.52, Math.min(w * 0.135, h * 0.31)] : [0.5, 0.29, Math.min(w * 0.275, h * 0.155)]), rot: (t) => [Math.sin(t * 0.33) * 0.12, Math.sin(t * 0.27) * 0.3], gain: 1.45, glow: [0.73, 0.5, 0.95] },
  qubit: service("qubit", 0.98, false, [0.34, 0.2, 0.0], (t) => [0.24 + Math.sin(t * 0.3) * 0.07, t * 0.24]),
  tree: service("tree", 0.98, true, [0.05, 0.28, 0.08], (t) => [0.2 + Math.sin(t * 0.25) * 0.05, t * 0.18]),
  arm: service("arm", 0.95, false, [0.03, 0.16, 0.5], rock(0.5, 0.4, 0.14)),
  launch: service("launch", 0.92, true, [0.36, 0.16, 0.0], rock(0.35, 0.5, 0.08)),
  malaysia: service("malaysia", 1, false, [0.42, 0.03, 0.03], rock(0.2, 0.35, 0.78), 1.45),
  // Share offering.
  coin: { ...service("coin", 1, false, [0.34, 0.2, 0.0], (t) => [0.08 + Math.sin(t * 0.4) * 0.06, Math.sin(t * 0.45) * 0.6], 1.2), tint: undefined, glow: [0.72, 0.5, 1] },
  ten: service("ten", 0.95, true, [0.03, 0.16, 0.5], (t) => [0.34 + Math.sin(t * 0.3) * 0.06, t * 0.25]),
  shares: service("shares", 0.9, false, [0.05, 0.28, 0.08], (t) => [0.3 + Math.sin(t * 0.3) * 0.08, 0.5 + Math.sin(t * 0.25) * 0.5]),
  tenth: service("tenth", 1, true, [0.36, 0.16, 0.0], (t) => [-0.3 + Math.sin(t * 0.35) * 0.1, Math.sin(t * 0.4) * 0.4], 1.35),
  target: service("target", 0.95, false, [0.42, 0.03, 0.03], rock(0.35, 0.4, 0.16, -0.25)),
  leap: service("leap", 0.98, true, [0.05, 0.2, 0.2], rock(0.3, 0.35, 0.2, -0.15), 1.4),
} satisfies Record<string, Scene>);

const PV = `#version 300 es
precision highp float;
layout(location=0) in vec3 aA; layout(location=1) in vec4 cA;
layout(location=2) in vec3 aB; layout(location=3) in vec4 cB; layout(location=4) in vec4 aS;
uniform float uT,uTime,uWave,uSignal,uGlobe,uUnit,uDpr,uGain; uniform vec2 uRes,uAt,uRot,uMouse,uPulse,uPulseAt;
out vec4 vC;
mat3 R(vec2 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y);return mat3(1.,0.,0.,0.,a,b,0.,-b,a)*mat3(c,0.,-d,0.,1.,0.,d,0.,c);}
void main(){
  float t=clamp(uT*1.7-aS.x*.7,0.,1.); t=t*t*t*(t*(t*6.-15.)+10.);
  vec3 p=mix(aA,aB,t); float mid=sin(t*3.14159);
  float an=aS.y*6.283+uTime*.3;
  p+=mid*vec3(cos(an),sin(an*1.3),sin(an))*(.25+aS.z*.75);
  p+=.014*sin(uTime*(.5+aS.z)+aS.yzw*40.);
  p.y+=uWave*(.17*sin(p.x*1.9+uTime*.7)+.12*sin(p.z*3.1-uTime*.9+p.x)+.06*sin(p.x*5.-uTime*1.3));
  float rad=length(p.xz); p.y+=uSignal*.15*sin(rad*5.2-uTime*2.4)*smoothstep(3.,.2,rad);
  p=R(uRot)*p;
  float k=4.2/(4.2-p.z);
  vec2 px=p.xy*k*uUnit;
  vec2 q=vec2(uAt.x*uRes.x,(1.-uAt.y)*uRes.y)+px;
  vec2 m=q-uMouse; float d=length(m)/(uRes.y*.16); q+=normalize(m+.001)*exp(-d*d)*uRes.y*.05*(.4+aS.z);
  vec2 g=q-uPulseAt; float ring=length(g)-uPulse.x; q+=normalize(g+.001)*exp(-ring*ring/(uRes.y*uRes.y*.004))*uPulse.y*uRes.y*.05;
  gl_Position=vec4(q/uRes*2.-1.,0.,1.);
  vec4 c=mix(cA,cB,t); float fl=mix(cA.w,cB.w,step(.5,t));
  float b=.75+.25*sin(uTime*(1.+aS.y*2.)+aS.w*6.283);
  if(fl>=0.) b=.55+1.5*pow(fract(fl*1.-uTime*.22),10.);
  if(uGlobe>.0) b*=mix(1.,smoothstep(-.25,.35,p.z)*.94+.06,uGlobe);
  b*=smoothstep(-2.2,.6,p.z)*.8+.35;
  float s=(aS.w<.06?3.4:1.35+aS.z*.9)*k*uDpr;
  gl_PointSize=s*(1.+mid*.6); vC=vec4(c.rgb*b*uGain,1.);
}`;
const PF = `#version 300 es
precision mediump float; in vec4 vC; out vec4 o;
void main(){float d=length(gl_PointCoord-.5)*2.; o=vec4(vC.rgb*smoothstep(1.,.15,d),0.);}`;
const MV = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aC; layout(location=2) in vec2 aPv; layout(location=3) in vec4 aK;
uniform float uTime,uUnit,uBloom; uniform vec2 uRes,uAt,uRot; out vec3 vC; out vec3 vK; out float vL;
mat3 R(vec2 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y);return mat3(1.,0.,0.,0.,a,b,0.,-b,a)*mat3(c,0.,-d,0.,1.,0.,d,0.,c);}
void main(){
  float f=aK.x,lag=abs(f)*.22; float b=smoothstep(0.,1.,clamp(uBloom*1.3-lag,0.,1.));
  vec3 p=aP; float st=step(1.5,aK.w);
  float a=-(1.-b)*f+sin(uTime*.8+f*2.)*.012*sign(f)-max(uBloom-1.,0.)*f*-.35;
  vec2 q=p.xy-aPv; q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; q*=mix(.35+.65*b,1.,st);
  p.xy=mix(q+aPv,p.xy,st);
  if(aK.w>.5&&st<.5) p.y+=.02*sin(uTime*1.3+f*3.);
  p=R(uRot)*p; float k=4.2/(4.2-p.z);
  gl_Position=vec4((vec2(uAt.x*uRes.x,(1.-uAt.y)*uRes.y)+p.xy*k*uUnit)/uRes*2.-1.,0.,1.);
  vC=aC; vK=aK.yzw; vL=.5+.5*sin(uRot.y*3.+f*1.5+p.x);
}`;
const MF = `#version 300 es
precision highp float; in vec3 vC; in vec3 vK; in float vL; uniform float uAlpha,uTime,uBloom; out vec4 o;
void main(){
  float u=vK.x,v=vK.y,a; vec3 c=vC;
  if(vK.z<.5){
    float e=abs(v-.5)*2.; float rim=smoothstep(.86,1.,e)+smoothstep(.05,0.,u)*.4;
    float vein=pow(1.-abs(sin((e*7.-u*5.)*1.6)),14.)*.16*(1.-e);
    float band=exp(-pow((u-fract(uTime*.11)*1.8+.4)*7.,2.));
    c*=.72+.4*vL*(1.-e*.35); c+=vC*rim*.45+vein+band*.28*vC+smoothstep(.12,0.,e)*.1;
    a=mix(.74,.95,rim);
  } else if(vK.z<1.5){ c*=.95+.25*vL; a=.95; }
  else { c*=.75+.5*vL+.5*exp(-pow((u-fract(uTime*.16)*1.5+.2)*8.,2.)); a=.95*smoothstep(0.,.5,uBloom); }
  a*=uAlpha; o=vec4(c*a,a);
}`;
const BV = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const BF = `#version 300 es
precision highp float; uniform vec2 uRes; uniform float uTime; uniform vec3 uGlow; uniform vec4 uOrb,uTint; out vec4 o;
float g(vec2 p,vec2 c,float r){p-=c;return exp(-dot(p,p)/(r*r));}
void main(){
  vec2 a=vec2(uRes.x/uRes.y,1.),p=gl_FragCoord.xy/uRes.y,c=vec2(uGlow.x*a.x,1.-uGlow.y); float t=uTime*.16;
  p+=.05*vec2(sin(p.y*5.+t*3.),cos(p.x*4.-t*2.));
  vec3 k=vec3(.012,.082,.040);
  k+=vec3(.02,.17,.075)*g(p,c,.75)*uGlow.z;
  k+=vec3(.015,.07,.22)*g(p,c+vec2(-.62+.08*sin(t*2.),-.2+.1*cos(t*1.6)),.42)*uGlow.z;
  k=mix(k,vec3(.25,.035,.035),g(p,c+vec2(.62+.08*cos(t*1.8),-.18+.1*sin(t*1.3)),.4)*uGlow.z*.75);
  k+=vec3(.17,.14,.01)*g(p,c+vec2(.1*sin(t*1.4),.36+.06*sin(t*2.)),.36)*uGlow.z*.8;
  k=mix(k,vec3(.008,.045,.026)+uTint.rgb*(g(p,c,.62)*.75+.13)+k*.22,uTint.a);
  if(uOrb.w>.01){ // the globe's dark body and thin atmosphere
    vec2 q=(gl_FragCoord.xy-uOrb.xy)/uOrb.z; float d=length(q),in_=smoothstep(1.005,.99,d);
    float edge=pow(min(d,1.),7.)*in_+exp(-max(d-1.,0.)*13.)*(1.-in_);
    k=mix(k,vec3(.008,.055,.045),in_*.7*uOrb.w)+vec3(.09,.36,.2)*edge*uOrb.w*(.45+.55*smoothstep(-.9,.9,q.y-q.x));
  }
  k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/160.;
  o=vec4(k,1.);
}`;

const KEY = "alam-motion";
export type Engine = { refresh(): void; destroy(): void };

export function start(): Engine {
  const root = document.documentElement, reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  try { const s = localStorage.getItem(KEY); if (s) paused = s === "off"; } catch { /* storage unavailable */ }
  const stop = new AbortController(), on = { signal: stop.signal, passive: true } as const;

  /* ---------- page state read on scroll ---------- */
  let scenes: HTMLElement[] = [], progress: HTMLElement[] = [], spies: { a: HTMLElement; to: HTMLElement }[] = [];
  let shown: string | null = null, heroOut = 0, dim = 1, marked = false, dirty = true;
  const visible = (e: HTMLElement) => e.getClientRects().length > 0;

  function read() {
    dirty = false;
    const h = innerHeight, y = scrollY, max = root.scrollHeight - h;
    root.classList.toggle("scrolled", y > 24);
    root.style.setProperty("--read", String(max > 0 ? Math.min(1, y / max) : 0));
    for (const e of progress) {
      const r = e.getBoundingClientRect(); if (r.bottom < -h || r.top > h * 2) continue;
      e.style.setProperty("--p", paused ? "1" : Math.max(0, Math.min(1, (h * 0.55 - r.top) / Math.max(1, r.height - h * 0.6))).toFixed(4));
    }
    tour.read(paused || !gl);
    let best = 0; shown = null; heroOut = 0; marked = false;
    for (const e of scenes) {
      const r = e.getBoundingClientRect(), v = Math.min(h, r.bottom) - Math.max(0, r.top);
      if (v > best) { best = v; shown = e.dataset.scene!; marked = !!e.closest("[data-mark]"); heroOut = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height))); }
    }
    // Between services the light dims, so it never competes with the text passing over it.
    dim = 1;
    const net = shown && (SCENES[shown].net || (SCENES[shown].tour && !tour.live)) && innerWidth < 1000; // on phones these stand above their text
    if (shown && (SCENES[shown].tint || net)) {
      const e = scenes.find((x) => x.dataset.scene === shown)!, r = e.getBoundingClientRect();
      const top = "progress" in e.dataset ? Math.max(r.top, Math.min(0, r.bottom - h)) : r.top; // pinned text does not pass over it
      dim = innerWidth >= 1000 ? Math.max(0.12, Math.min(1, (best / Math.min(h, r.height) - 0.55) * 3.4)) : Math.max(0.16, Math.min(1, 1.15 + (top - h * 0.02) / (h * 0.3), net ? (h * 0.35 - top) / (h * 0.3) : (h * 0.9 - top) / (h * 0.4)));
    }
    let cur: HTMLElement | null = null;
    for (const s of spies) if (s.to.getBoundingClientRect().top < h * 0.4) cur = s.a;
    for (const s of spies) s.a.classList.toggle("on", s.a === cur);
  }
  /* ---------- tower light shows ---------- */
  const towers = new Map<HTMLCanvasElement, Tower | Horizon>();
  const seen = new IntersectionObserver((es) => { for (const e of es) { const w = towers.get(e.target as HTMLCanvasElement); if (w) { w.visible = e.isIntersecting; if (w.visible) w.resize(); } } wake(); }, { rootMargin: "60px" });
  function collectTowers() {
    for (const [el] of towers) if (!el.isConnected) { seen.unobserve(el); towers.delete(el); }
    document.querySelectorAll<HTMLCanvasElement>("canvas[data-tower]").forEach((el) => {
      if (towers.has(el)) return;
      const w = el.dataset.tower === "day" ? new Horizon(el) : new Tower(el); towers.set(el, w); seen.observe(el); el.parentElement!.classList.add("lit");
      (el.closest(".horizon, .footer") ?? el).addEventListener("pointerenter", () => w.cheer(), on);
    });
  }

  /* ---------- industries: one panel open at a time, moving on by itself ---------- */
  const prisms = new Set<HTMLElement>(), prismSeen = new Set<Element>();
  const prismIO = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? prismSeen.add(e.target) : prismSeen.delete(e.target))), { threshold: 0.35 });
  const open = (ul: HTMLElement, li: Element | null) => { if (li && li.parentElement === ul) for (const c of ul.children) c.classList.toggle("on", c === li); };
  function collectPrisms() {
    document.querySelectorAll<HTMLElement>("[data-prism]").forEach((ul) => {
      if (prisms.has(ul)) return; prisms.add(ul); prismIO.observe(ul);
      const pick = (e: Event) => { ul.dataset.held = String(performance.now()); open(ul, (e.target as Element).closest("li")); };
      ul.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") pick(e); }, on); ul.addEventListener("click", pick, on);
    });
  }
  const prismTimer = setInterval(() => {
    for (const ul of prisms) {
      if (!ul.isConnected) { prismIO.unobserve(ul); prisms.delete(ul); continue; }
      if (paused || document.hidden || !prismSeen.has(ul) || ul.matches(":hover") || performance.now() - Number(ul.dataset.held ?? -9e9) < 6000) continue;
      open(ul, ul.querySelector(".on")?.nextElementSibling ?? ul.firstElementChild);
    }
  }, 3400);

  function collect() {
    collectTowers(); collectPrisms();
    const all = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].filter(visible);
    tour.el = document.querySelector("[data-tour]"); scenes = all("[data-scene]"); progress = all("[data-progress]");
    spies = all("[data-spy] a[href^='#']").flatMap((a) => { const to = document.getElementById(a.getAttribute("href")!.slice(1)); return to ? [{ a, to }] : []; });
    syncToggle(); read(); wake();
  }
  function syncToggle() {
    root.dataset.motion = paused ? "off" : "on";
    document.querySelectorAll<HTMLElement>("[data-motion-toggle]").forEach((b) => { b.hidden = false; b.textContent = paused ? "Play animation" : "Pause animation"; });
  }

  /* ---------- pointer ---------- */
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, nx: 0, ny: 0 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    if (mouse.tx < -999) { mouse.x = e.clientX; mouse.y = e.clientY; }
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    if (paused) return;
    const b = (e.target as Element).closest?.<HTMLElement>(".btn,[data-tilt]"); if (!b) return;
    const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    b.style.setProperty("--mx", x.toFixed(3)); b.style.setProperty("--my", y.toFixed(3));
  }, on);
  document.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = -9999; mouse.x = mouse.y = -9999; }, on);
  let pulseAt = -9, pulseX = 0, pulseY = 0;
  // Pointing at a capability sends a wave of light through its service's form.
  document.addEventListener("pointerover", (e) => {
    const li = e.pointerType === "mouse" && !paused && (e.target as Element).closest?.<HTMLElement>("[data-charge] li,[data-charge] tbody tr");
    if (!li || li.contains(e.relatedTarget as Node | null) || !shown || !SCENES[shown].tint) return;
    const [x, y] = SCENES[shown].at(innerWidth, innerHeight, innerWidth >= 1000); pulseAt = clock; pulseX = x * innerWidth; pulseY = y * innerHeight; wake();
  }, on);
  addEventListener("pointerdown", (e) => { pulseAt = clock; pulseX = e.clientX; pulseY = e.clientY; }, on);
  document.addEventListener("click", (e) => {
    if (!(e.target as Element).closest?.("[data-motion-toggle]")) return;
    paused = !paused; try { localStorage.setItem(KEY, paused ? "off" : "on"); } catch { /* storage unavailable */ }
    syncToggle(); read(); last = 0; wake();
  }, on);
  addEventListener("scroll", () => { dirty = true; if (paused) read(); wake(); }, on);

  addEventListener("resize", () => { for (const w of towers.values()) w.resize(); wake(); }, on);

  /* ---------- light field ---------- */
  const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-field]");
  let gl = canvas?.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" }) ?? null;
  let clock = 0, last = 0, raf = 0, draw: (dt: number) => void = () => {}, resize = () => {};

  if (gl && canvas) {
    const g = gl;
    const prog = (v: string, f: string) => {
      const p = g.createProgram()!;
      for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) { const sh = g.createShader(t)!; g.shaderSource(sh, s); g.compileShader(sh); g.attachShader(p, sh); }
      g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || "shader");
      const u: Record<string, WebGLUniformLocation | null> = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i)!; u[a.name] = g.getUniformLocation(p, a.name); }
      return { p, u };
    };
    const P = prog(PV, PF), M = prog(MV, MF), B = prog(BV, BF), E = prog(LINE_VERT, LINE_FRAG);
    let N = innerWidth < 800 ? 10000 : 24000, shownN = N, dpr = 1, w = 0, h = 0;
    const cache = new Map<ShapeName, Float32Array>();
    const shape = (s: ShapeName) => { let a = cache.get(s); if (!a) cache.set(s, (a = build(s, N))); return a; };

    const vaoP = g.createVertexArray(), bufA = g.createBuffer(), bufB = g.createBuffer(), bufS = g.createBuffer();
    const seeds = new Float32Array(N * 4).map(() => Math.random());
    const from = new Float32Array(N * 7);
    // Everything begins as a slow spiral of light, then gathers into the first form.
    const first = shape("lotus");
    for (let i = 0; i < N; i++) { const a = Math.random() * 40, r = 0.6 + a * 0.085; from.set([Math.cos(a) * r, (Math.random() - 0.5) * 2.4, Math.sin(a) * r * 0.7, first[i * 7 + 3] * 0.7, first[i * 7 + 4] * 0.7, first[i * 7 + 5] * 0.7, -1], i * 7); }
    let to: Float32Array = from;
    const load = (b: WebGLBuffer | null, d: Float32Array<ArrayBufferLike>) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d as Float32Array<ArrayBuffer>, g.DYNAMIC_DRAW); };
    g.bindVertexArray(vaoP);
    load(bufA, from); g.vertexAttribPointer(0, 3, g.FLOAT, false, 28, 0); g.vertexAttribPointer(1, 4, g.FLOAT, false, 28, 12);
    load(bufB, to); g.vertexAttribPointer(2, 3, g.FLOAT, false, 28, 0); g.vertexAttribPointer(3, 4, g.FLOAT, false, 28, 12);
    load(bufS, seeds); g.vertexAttribPointer(4, 4, g.FLOAT, false, 16, 0);
    for (let i = 0; i < 5; i++) g.enableVertexAttribArray(i);
    const mesh = lotusMesh(), vaoM = g.createVertexArray(), F = MESH_STRIDE * 4;
    g.bindVertexArray(vaoM); load(g.createBuffer(), mesh);
    ([[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 4, 32]] as const).forEach(([i, n, off]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, F, off); });
    // Built when the mind first comes on screen.
    let vaoE: WebGLVertexArrayObject | null = null, lineCount = 0;
    const lines = () => {
      const d = mindLines(), F4 = LINE_STRIDE * 4; vaoE = g.createVertexArray(); lineCount = d.length / LINE_STRIDE; g.bindVertexArray(vaoE); load(g.createBuffer(), d);
      ([[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 4, 36], [4, 3, 52]] as const).forEach(([i, n, off]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, F4, off); });
    };
    const vaoB = g.createVertexArray();

    let name = "", morph = 1, bloom = 0;
    const cur = { x: 0.5, y: 0.5, unit: 100, rx: 0, ry: 0, wave: 0, signal: 0, globe: 0, mesh: 0, net: 0, gain: 1, gx: 0.5, gy: 0.5, gz: 0, tr: 0, tg: 0, tb: 0, ta: 0, dim: 1, mark: 0, tour: 0, la: 0, lo: 0 };
    let settled = false;

    function go(next: string) {
      const s = SCENES[next].shape, had = name && SCENES[name].shape;
      name = next; if (s === had) return;
      if (morph < 1) { // interrupted: bake where each particle is now
        for (let i = 0; i < N; i++) { let t = Math.min(1, Math.max(0, morph * 1.7 - seeds[i * 4] * 0.7)); t = t * t * t * (t * (t * 6 - 15) + 10); for (let k = 0; k < 7; k++) from[i * 7 + k] += (to[i * 7 + k] - from[i * 7 + k]) * t; }
      } else if (to !== from) from.set(to);
      to = shape(s); load(bufA, from); load(bufB, to); morph = 0; if (s === "lotus") bloom = 0;
    }

    resize = () => {
      const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
      dpr = Math.min(devicePixelRatio || 1, quality);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.viewport(0, 0, canvas.width, canvas.height);
    };
    let quality = innerWidth < 800 ? 1.75 : 1.5, slow = 0, frames = 0;

    draw = (dt) => {
      if (!shown) return;
      if (shown !== name) go(shown);
      const s = SCENES[name], [ax, ay, unit] = s.at(w, h, w >= 1000), [rx, ry] = s.rot(clock);
      const still = paused, e = still || !settled ? 1 : 1 - Math.exp(-dt * 2.6);
      const px = mouse.tx < -999 ? 0 : mouse.tx / w - 0.5, py = mouse.tx < -999 ? 0 : mouse.ty / h - 0.5;
      mouse.nx += (px - mouse.nx) * (still ? 0 : Math.min(1, dt * 4)); mouse.ny += (py - mouse.ny) * (still ? 0 : Math.min(1, dt * 4));
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 10); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 10);
      const L = (k: keyof typeof cur, v: number) => { cur[k] += (v - cur[k]) * e; };
      L("x", ax); L("y", ay); L("unit", unit); L("rx", rx); L("ry", ry); L("wave", s.wave ?? 0); L("signal", s.signal ?? 0); L("globe", s.globe ?? 0);
      L("tour", s.tour ?? 0); if (s.tour) { const [la, lo] = tour.focus(); L("la", la); L("lo", lo); }
      L("gain", s.gain ?? 1); L("gx", s.glow[0]); L("gy", s.glow[1]); L("gz", s.glow[2]); const tn = s.tint; if (tn) { L("tr", tn[0]); L("tg", tn[1]); L("tb", tn[2]); } L("ta", tn?.[3] ?? 0);
      cur.dim += (dim - cur.dim) * (still ? 1 : Math.min(1, dt * 7));
      if (!settled) { settled = true; cur.mesh = 0; cur.gz = still ? cur.gz : 0; }
      morph = still ? 1 : Math.min(1, morph + dt / 2.3);
      bloom = still ? 1 : s.mesh ? Math.min(1, bloom + dt / 2.6) : bloom;
      cur.mesh += ((s.mesh ?? 0) - cur.mesh) * (still ? 1 : 1 - Math.exp(-dt * (s.mesh ? 1.6 : 6)));
      cur.net += ((s.net && morph > 0.45 ? 1 : 0) - cur.net) * (still ? 1 : 1 - Math.exp(-dt * (s.net ? 1.5 : 7)));
      const leave = still ? 0 : name === "lotus" ? heroOut : 0;
      const W = canvas.width, H = canvas.height, rot: [number, number] = [cur.rx + mouse.ny * 0.3, cur.ry + mouse.nx * 0.55], at = [cur.x, cur.y - leave * 0.12], un = cur.unit * dpr * (1 + leave * 0.35);
      if (cur.tour > 0.001) { const f = project(sph(cur.la, cur.lo), rot); at[0] -= (f[0] * cur.unit * cur.tour) / w; at[1] += (f[1] * cur.unit * cur.tour) / h; }
      tour.place({ x: at[0], y: at[1], unit: cur.unit, rot, w, h }, !!s.tour && morph > 0.75);

      g.disable(g.BLEND); g.useProgram(B.p); g.bindVertexArray(vaoB);
      g.uniform2f(B.u.uRes, W, H); g.uniform1f(B.u.uTime, clock); g.uniform3f(B.u.uGlow, cur.gx, cur.gy, cur.gz); g.uniform4f(B.u.uTint, cur.tr, cur.tg, cur.tb, cur.ta); g.uniform4f(B.u.uOrb, at[0] * W, (1 - at[1]) * H, un * 1.03, cur.globe * morph); g.drawArrays(g.TRIANGLES, 0, 3);
      g.enable(g.BLEND);
      // The logo as a watermark: under everything else, and gone where the lotus itself is the scene.
      cur.mark += ((marked && !s.mesh ? 1 : 0) - cur.mark) * (still ? 1 : 1 - Math.exp(-dt * 1.4));
      if (cur.mark > 0.01) {
        const br = 0.5 + 0.5 * Math.sin(clock * 0.45), big = w >= 1000;
        g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(M.p); g.bindVertexArray(vaoM);
        g.uniform2f(M.u.uRes, W, H); g.uniform2f(M.u.uAt, 0.5, big ? 0.6 : 0.56); g.uniform2f(M.u.uRot, Math.sin(clock * 0.21) * 0.05, Math.sin(clock * 0.27) * 0.22);
        g.uniform1f(M.u.uUnit, (big ? Math.min(w * 0.3, h * 0.46) : Math.min(w * 0.42, h * 0.3)) * dpr * (1 + 0.025 * br));
        g.uniform1f(M.u.uTime, clock * 0.5); g.uniform1f(M.u.uBloom, 1 + 0.14 * br); g.uniform1f(M.u.uAlpha, cur.mark * (big ? 0.1 : 0.08) * (0.7 + 0.3 * br));
        g.drawArrays(g.TRIANGLES, 0, mesh.length / MESH_STRIDE);
      }
      if (cur.mesh > 0.01) {
        g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(M.p); g.bindVertexArray(vaoM);
        g.uniform2f(M.u.uRes, W, H); g.uniform2fv(M.u.uAt, at); g.uniform2fv(M.u.uRot, rot); g.uniform1f(M.u.uUnit, un);
        g.uniform1f(M.u.uTime, clock); g.uniform1f(M.u.uBloom, bloom + leave * 1.2); g.uniform1f(M.u.uAlpha, cur.mesh * (1 - leave * 0.75));
        g.drawArrays(g.TRIANGLES, 0, mesh.length / MESH_STRIDE);
      }
      g.blendFunc(g.ONE, g.ONE);
      if (cur.net > 0.01) {
        if (!vaoE) lines();
        g.useProgram(E.p); g.bindVertexArray(vaoE); g.uniform2f(E.u.uRes, W, H); g.uniform2fv(E.u.uAt, at); g.uniform2fv(E.u.uRot, rot); g.uniform1f(E.u.uUnit, un); g.uniform1f(E.u.uDpr, dpr);
        g.uniform1f(E.u.uTime, clock); g.uniform1f(E.u.uAlpha, cur.net * cur.dim); g.uniform1f(E.u.uNarrow, w < 1000 ? 1 : 0); g.uniform2f(E.u.uMouse, still ? -9999 : mouse.x * dpr, still ? -9999 : (h - mouse.y) * dpr);
        g.drawArrays(g.TRIANGLES, 0, lineCount);
      }
      g.useProgram(P.p); g.bindVertexArray(vaoP);
      const pa = clock - pulseAt;
      g.uniform2f(P.u.uRes, W, H); g.uniform2fv(P.u.uAt, at); g.uniform2fv(P.u.uRot, rot); g.uniform1f(P.u.uUnit, un);
      g.uniform1f(P.u.uT, morph); g.uniform1f(P.u.uTime, clock); g.uniform1f(P.u.uWave, cur.wave); g.uniform1f(P.u.uSignal, cur.signal); g.uniform1f(P.u.uGlobe, cur.globe);
      g.uniform1f(P.u.uDpr, dpr * (1 + 0.3 * cur.tour)); g.uniform1f(P.u.uGain, cur.dim * cur.gain * Math.sqrt(N / shownN)); g.uniform2f(P.u.uMouse, still ? -9999 : mouse.x * dpr, still ? -9999 : (h - mouse.y) * dpr);
      g.uniform2f(P.u.uPulse, pa * h * 0.9 * dpr, pa >= 0 && pa < 1.6 ? 1 - pa / 1.6 : 0); g.uniform2f(P.u.uPulseAt, pulseX * dpr, (h - pulseY) * dpr);
      g.drawArrays(g.POINTS, 0, shownN);

      // Step down on devices that cannot hold the frame rate.
      if (!still && dt > 0 && dt < 0.4 && ++frames > 20) { slow = slow * 0.95 + dt * 0.05; if (frames > 80 && slow > 0.027 && shownN > 5000) { shownN = Math.round(shownN * 0.6); quality = Math.max(0.8, quality * 0.75); frames = 0; slow = 0; resize(); } }
    };
    canvas.addEventListener("webglcontextlost", () => { root.classList.remove("gl"); draw = () => {}; }, on);
    addEventListener("resize", () => { if (Math.abs(canvas.getBoundingClientRect().width - w) > 1 || innerWidth >= 1000) resize(); dirty = true; if (paused) read(); wake(); }, on);
    resize(); root.classList.add("gl");
  } else addEventListener("resize", () => { dirty = true; wake(); }, on);

  function tick(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now;
    if (dirty) read();
    if (!paused) clock += dt;
    draw(paused ? 0 : dt);
    let show = false;
    for (const w of towers.values()) if (w.visible) { w.draw(dt, paused); show = true; }
    // Sleep while no see-through section is on screen, or when motion is paused.
    if (!paused && ((shown && gl) || show)) wake(); else last = 0;
  }
  function wake() { if (!raf && !stop.signal.aborted) raf = requestAnimationFrame(tick); }
  if (paused) clock = 4;
  reduced.addEventListener("change", (e) => { paused = e.matches; syncToggle(); read(); wake(); }, { signal: stop.signal });

  collect();
  document.fonts?.ready.then(() => { dirty = true; wake(); });
  return { refresh: collect, destroy() { stop.abort(); seen.disconnect(); prismIO.disconnect(); clearInterval(prismTimer); cancelAnimationFrame(raf); gl = null; root.classList.remove("gl"); } };
}
