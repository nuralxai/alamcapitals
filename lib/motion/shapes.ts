// Point sets the light field can take. Every shape returns the same number of
// particles: xyz + rgb + flow, where flow (0..1) makes light travel along a line and -1 is static.
import { DOTS, PETALS, RIBBONS } from "@/lib/logo";
import { LINES, TOP } from "@/lib/tower";
import { LAND } from "./land";
import { MALAYSIA } from "./malaysia";
import { mind, petal, skinTone } from "./mind";

export type ShapeName = "lotus" | "wave" | "helix" | "network" | "globe" | "hubs" | "signal" | ServiceShape;
export type ServiceShape = "cloud" | "brain" | "code" | "shield" | "plan" | "links" | "orbits"
  | "crowd" | "vault" | "vitals" | "vision" | "suite"
  | "skyline" | "eye" | "summit" | "group" | "gem" | "mind"
  | "reach" | "qubit" | "tree" | "arm" | "launch" | "malaysia"
  | "coin" | "ten" | "units" | "fifth" | "target" | "leap";
type P = [number, number, number];

export const rgb = (h: string): P => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as P;
const SPECTRUM = ["#2f7bf0", "#5bc940", "#fdf032", "#ff9f1a", "#f92a22"].map(rgb);
const LEAF = rgb("#9fdc8f");
export function spectrum(t: number): P {
  const x = Math.min(0.9999, Math.max(0, t)) * (SPECTRUM.length - 1), i = Math.floor(x), f = x - i;
  return SPECTRUM[i].map((c, k) => c + (SPECTRUM[i + 1][k] - c) * f) as P;
}

/** The three offices: latitude, longitude and colour, in the order of `about.regions`. */
export const HUBS: [number, number, string][] = [[3.1, 101.7, "#fdf032"], [51.5, -0.1, "#4a93ff"], [17, 79, "#ff9f1a"]];
/** A point at t (0 to 1) on the raised path of light from hub a to hub b. */
export function route(a: number, b: number, t: number): P {
  const A = sph(HUBS[a][0], HUBS[a][1]), B = sph(HUBS[b][0], HUBS[b][1]), w = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  const h = 1 + Math.sin(t * Math.PI) * w * 0.24, f = Math.sin((1 - t) * w) / Math.sin(w), g = Math.sin(t * w) / Math.sin(w);
  return A.map((c, k) => (c * f + B[k] * g) * h) as P;
}

/** Logo pixels to model units; the origin is where the petals meet. */
const S = 240, U = (x: number) => (x - 332) / S, V = (y: number) => (300 - y) / S;
const LEAN: Record<string, number> = { yellow: -0.18, green: 0.06, orange: 0.06, blue: 0.34, red: 0.34 };
const FOLD: Record<string, number> = { yellow: 0, green: 0.79, orange: -0.79, blue: 1.34, red: -1.34 };

/** A point on petal i at u (base to tip) and v (edge to edge), cupped into 3D. */
function onPetal(i: number, u: number, v: number): P {
  const p = PETALS[i], n = p.l.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k;
  const l = p.l[k] + (p.l[k + 1] - p.l[k]) * f, r = p.r[k] + (p.r[k + 1] - p.r[k]) * f, w = l + (r - l) * v;
  const dx = p.tip[0] - p.base[0], dy = p.tip[1] - p.base[1], L = Math.hypot(dx, dy);
  const e = (v - 0.5) * 2;
  return [U(p.base[0] + dx * u - (dy / L) * w), V(p.base[1] + dy * u + (dx / L) * w),
    LEAN[p.id] * u * (0.4 + u) + e * e * 0.12 * Math.sin(u * Math.PI)];
}
function onDot(i: number, rad: number, a: number): P {
  const d = DOTS[i], t = (d.ang * Math.PI) / 180, x = Math.cos(a) * d.a * rad, y = Math.sin(a) * d.b * rad;
  return [U(d.c[0] + x * Math.cos(t) - y * Math.sin(t)), V(d.c[1] + x * Math.sin(t) + y * Math.cos(t)), LEAN[d.id] * 1.55];
}
function onRibbon(i: number, u: number, v: number): P {
  const [a, b] = RIBBONS[i], n = a.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k;
  const at = (q: [number, number][], c: 0 | 1) => {
    const g = (j: number) => q[Math.max(0, Math.min(n, j))][c], p0 = g(k - 1), p1 = g(k), p2 = g(k + 1), p3 = g(k + 2);
    return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f);
  };
  return [U(at(a, 0) + (at(b, 0) - at(a, 0)) * v), V(at(a, 1) + (at(b, 1) - at(a, 1)) * v), (i === 2 ? 0.05 : 0) + u * (i < 2 ? 0.25 : 0)];
}

/** Triangles for the glass petals: position3, colour3, pivot2, fold, u, v, kind (0 petal, 1 seed, 2 stem). */
export function lotusMesh(): Float32Array {
  const out: number[] = [];
  const quad = (f: (u: number, v: number) => P, nu: number, nv: number, col: (u: number) => P, piv: [number, number], fold: number, kind: number) => {
    const vert = (u: number, v: number) => out.push(...f(u, v), ...col(u), ...piv, fold, u, v, kind);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i / nu, b = (i + 1) / nu, c = j / nv, d = (j + 1) / nv;
      vert(a, c); vert(b, c); vert(a, d); vert(a, d); vert(b, c); vert(b, d);
    }
  };
  const stem = rgb("#4fa53f");
  RIBBONS.forEach((_, i) => quad((u, v) => onRibbon(i, u, v), 40, 1, () => stem, [0, 0], 0, 2));
  PETALS.forEach((p, i) => {
    const a = rgb(p.from), b = rgb(p.to), piv: [number, number] = [U(p.base[0]), V(p.base[1])];
    const j = DOTS.findIndex((d) => d.id === p.id);
    quad((u, v) => onPetal(i, u, v), 26, 10, (u) => a.map((c, k) => c + (b[k] - c) * u) as P, piv, FOLD[p.id], 0);
    quad((u, v) => onDot(j, v, u * Math.PI * 2), 28, 2, () => rgb(DOTS[j].fill), piv, FOLD[p.id], 1);
  });
  return new Float32Array(out);
}
export const MESH_STRIDE = 12;

const R = Math.random, TAU = Math.PI * 2;
const ball = (r: number): P => { const z = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - z * z), q = r * Math.cbrt(R()); return [s * Math.cos(a) * q, s * Math.sin(a) * q, z * q]; };
export const sph = (lat: number, lon: number, r = 1): P => {
  const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r];
};

type Put = (i: number, p: P, c: P, k?: number, flow?: number) => void;
const mix = (a: P, b: P, t: number) => a.map((c, k) => c + (b[k] - c) * t) as P;
const onSphere = (): P => { const z = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), s * Math.sin(a), z]; };
/** A point on a box: mostly along its edges, so it reads as a solid. */
function onBox(c: P, half: P, edge = 0.6): P {
  const q = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1], k = Math.floor(R() * 3), sg = () => (R() < 0.5 ? -1 : 1);
  q[k] = sg(); if (R() < edge) q[(k + 1) % 3] = sg();
  return [c[0] + q[0] * half[0], c[1] + q[1] * half[1], c[2] + q[2] * half[2]];
}
const WHITE: P = [0.9, 0.96, 1], SKY = rgb("#3f8cff"), SUN = rgb("#fdf032"), GREEN = rgb("#5bc940"), RED = rgb("#ff3b30"), AMBER = rgb("#ff9f1a");

/** A standing figure, about 0.62 tall, feet at the origin. */
function onPerson(): P {
  const s = onSphere();
  if (R() < 0.3) return [s[0] * 0.075, 0.55 + s[1] * 0.085, s[2] * 0.075];
  const y = R(), w = y > 0.75 ? 0.15 * Math.sqrt(1 - ((y - 0.75) / 0.25) ** 2) : 0.09 + 0.08 * (y / 0.75) ** 2, a = R() * TAU;
  return [Math.cos(a) * w, y * 0.43, Math.sin(a) * w * 0.6];
}
const near = (p: P, d: number): P => [p[0] + (R() - 0.5) * d, p[1] + (R() - 0.5) * d, p[2] + (R() - 0.5) * d];

/** A point on the skin of a rounded limb from a to b, with its radius at each end. `t` is how far along it is. */
function onLimb(a: P, b: P, ra: number, rb: number, t = R()): P {
  const d = b.map((c, k) => c - a[k]) as P, L = Math.hypot(...d) || 1, s = onSphere(), dot = (s[0] * d[0] + s[1] * d[1] + s[2] * d[2]) / (L * L);
  const o = s.map((c, k) => c - d[k] * dot) as P, m = Math.hypot(...o) || 1, r = ra + (rb - ra) * t;
  return a.map((c, k) => c + d[k] * t + (o[k] / m) * r) as P;
}
/** One hand reaching along x to a fingertip at the origin: [from, to, radius, radius]. */
const HAND: [P, P, number, number][] = (() => {
  const out: [P, P, number, number][] = [[[-1.85, -0.3, 0], [-1.22, -0.06, 0], 0.19, 0.135]];
  const finger = (r: number, ...p: P[]) => p.slice(1).forEach((q, k) => out.push([p[k], q, r * (1 - k * 0.12), r * (0.88 - k * 0.12)]));
  finger(0.075, [-1.16, 0.0, 0], [-0.74, 0.14, 0], [-0.46, 0.17, 0.03], [-0.24, 0.12, 0.03], [-0.05, 0.03, 0]);
  finger(0.078, [-1.16, -0.04, 0], [-0.7, 0.01, 0.02], [-0.43, -0.04, 0.09], [-0.27, -0.15, 0.11], [-0.2, -0.27, 0.08]);
  finger(0.074, [-1.16, -0.09, 0], [-0.74, -0.12, 0.02], [-0.51, -0.2, 0.09], [-0.39, -0.32, 0.11], [-0.35, -0.43, 0.07]);
  finger(0.064, [-1.18, -0.13, 0], [-0.82, -0.24, 0], [-0.66, -0.34, 0.06], [-0.58, -0.44, 0.07], [-0.57, -0.52, 0.03]);
  finger(0.08, [-1.18, 0.03, 0.03], [-0.98, 0.24, 0.1], [-0.76, 0.35, 0.14], [-0.58, 0.36, 0.12]);
  return out;
})();
const HAND_LEN = HAND.map(([a, b, r]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * (r + 0.05)), HAND_SUM = HAND_LEN.reduce((a, b) => a + b, 0);

/** One form per service and product. All fit in a sphere of about 1.35 units. */
const SERVICE: Record<ServiceShape, (n: number, put: Put) => void> = {
  // Loads leave the racks below and stream up into the cloud.
  cloud(n, put) {
    const B: [number, number, number, number][] = [[-0.82, 0.42, 0, 0.38], [-0.32, 0.72, 0.06, 0.52], [0.34, 0.64, -0.08, 0.47], [0.86, 0.4, 0, 0.36], [0, 0.42, 0.24, 0.46], [0.1, 0.42, -0.3, 0.42]];
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.6) {
        for (let k = 0; k < 12; k++) {
          const b = B[Math.floor(R() * 6)], s = onSphere(), p: P = [b[0] + s[0] * b[3], b[1] + s[1] * b[3], b[2] + s[2] * b[3]];
          if (k < 11 && B.some((o) => o !== b && Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) < o[3] * 0.97)) continue;
          p[1] = Math.max(0.2 + R() * 0.02, p[1]); put(i, p, mix(SKY, WHITE, Math.max(0, Math.min(1, p[1] - 0.15))), 0.62); break;
        }
      } else if (q < 0.82) { const k = i % 9, t = R(), a = (k % 3) - 1; put(i, [a * 0.72 + (Math.floor(k / 3) - 1) * 0.15, -0.85 + t * 1.05, (Math.floor(k / 3) - 1) * 0.2], mix(GREEN, SKY, t), 0.9, t); }
      else { const k = i % 9; put(i, onBox([((k % 3) - 1) * 0.72, -1.2 + Math.floor(k / 3) * 0.15, 0], [0.27, 0.055, 0.27], 0.8), R() < 0.12 ? SUN : SKY, 0.7); }
    }
  },
  // A brain with folded surface; thoughts run from its centre to the surface.
  brain(n, put) {
    const fold = (s: P) => Math.sin(s[0] * 7 + 2.4 * Math.sin(s[1] * 5 + s[2] * 3)) * Math.sin(s[1] * 8 + 2 * Math.sin(s[0] * 5 - s[2] * 4));
    const skin = (s: P, k = 1): P => { const f = (1 + 0.075 * fold(s)) * (1 - 0.2 * Math.exp(-((s[2] / 0.1) ** 2))) * k; return [s[0] * 1.2 * f, (s[1] < -0.35 ? -0.35 + (s[1] + 0.35) * 0.45 : s[1]) * 0.92 * f + 0.15, s[2] * 0.88 * f]; };
    const paths = Array.from({ length: 60 }, () => [onSphere(), onSphere()] as const);
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.64) { const s = onSphere(), f = fold(s); put(i, skin(s), mix(AMBER, SUN, 0.5 + f * 0.5), 0.16 + 0.85 * Math.max(0, f) ** 0.7); }
      else if (q < 0.74) { const s = onSphere(); put(i, [0.72 + s[0] * 0.38, -0.52 + s[1] * 0.24, s[2] * 0.42], AMBER, 0.3 + 0.6 * Math.max(0, Math.sin(s[1] * 26))); }
      else if (q < 0.79) { const t = R(), a = R() * TAU; put(i, [0.3 + t * 0.16 + Math.cos(a) * 0.11, -0.45 - t * 0.6, Math.sin(a) * 0.11], SUN, 0.6, 1 - t); }
      else if (q < 0.95) { const [a, b] = paths[i % 60], t = R(), m = Math.abs(t * 2 - 1); put(i, skin(mix(a, b, t), 0.55 + 0.45 * m), spectrum((i % 60) / 59), 0.8, t); }
      else { const s = onSphere(), r = 1.15 + R() * 0.5; put(i, [s[0] * 1.2 * r, s[1] * r + 0.1, s[2] * r], SUN, 0.4); }
    }
  },
  // Solid </> in front of lines of code that keep being written.
  code(n, put) {
    const bars: [number, number, number, number][] = [[-0.62, 0.62, -1.18, 0], [-1.18, 0, -0.62, -0.62], [0.24, 0.82, -0.24, -0.82], [0.62, 0.62, 1.18, 0], [1.18, 0, 0.62, -0.62]];
    const lines = Array.from({ length: 13 }, (_, k) => ({ y: 1.15 - k * 0.19, x: -1.3 + [0, 0.2, 0.4, 0.4, 0.6, 0.2, 0][k % 7], w: 0.7 + R() * 1.3 }));
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.74) {
        const k = i % 5, [x0, y0, x1, y1] = bars[k], L = Math.hypot(x1 - x0, y1 - y0), b = onBox([0, 0, 0], [1, 0.1, 0.12], 0.7), t = (b[0] + 1) / 2, dx = (x1 - x0) / L, dy = (y1 - y0) / L;
        put(i, [x0 + (x1 - x0) * t - dy * b[1], y0 + (y1 - y0) * t + dx * b[1], b[2] + 0.2], k === 2 ? SUN : GREEN, 0.95, R() < 0.25 ? t : -1);
      } else { const k = i % 13, l = lines[k], t = R(); put(i, [l.x + t * l.w, l.y + (R() - 0.5) * 0.035, -0.55], spectrum(k / 12), 0.34, t); }
    }
  },
  // A curved shield with a tick, inside two scanning rings.
  shield(n, put) {
    const wide = (y: number) => (y > 0 ? 0.88 + 0.05 * y : 0.88 * Math.sqrt(Math.max(0, 1 - (-y / 1.22) ** 1.9)));
    const at = (u: number, y: number): P => [u * wide(y), y + (y > 0.85 ? 0.1 * (1 - Math.abs(u)) : 0), 0.42 * (1 - u * u) * (1 - 0.35 * y * y) - 0.15];
    const tick: [number, number][] = [[-0.36, 0.02], [-0.08, -0.28], [0.42, 0.36]];
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.38) { const h = R() < 0.5, a = -1.2 + Math.floor(R() * 13) * 0.18, y = h ? a : -1.2 + R() * 2.16; put(i, at(h ? R() * 2 - 1 : (Math.floor(R() * 9) - 4) / 4, y), RED, 0.42, h ? -1 : (y + 1.2) / 2.2); }
      else if (q < 0.6) { const t = R(); const p = t < 0.3 ? at((t / 0.3) * 2 - 1, 0.96) : at(R() < 0.5 ? -1 : 1, 0.96 - ((t - 0.3) / 0.7) * 2.18); put(i, [p[0] + (R() - 0.5) * 0.045, p[1] + (R() - 0.5) * 0.045, p[2]], mix(RED, WHITE, 0.3), 0.9, t); }
      else if (q < 0.75) { const t = R(), k = t < 0.36 ? 0 : 1, f = k ? (t - 0.36) / 0.64 : t / 0.36, a = tick[k], b = tick[k + 1]; put(i, [a[0] + (b[0] - a[0]) * f + (R() - 0.5) * 0.1, a[1] + (b[1] - a[1]) * f + (R() - 0.5) * 0.1, 0.42 + R() * 0.08], WHITE, 0.85, t); }
      else if (q < 0.95) { const k = i % 2, t = R(), a = t * TAU, r = 1.32 + k * 0.16, tl = k ? 0.5 : -0.35; put(i, [Math.cos(a) * r, Math.sin(a) * r * Math.sin(tl), Math.sin(a) * r * Math.cos(tl)], k ? AMBER : RED, 0.8, t); }
      else { const s = onSphere(); put(i, [s[0] * 1.6, s[1] * 1.4, s[2] * 1.6], RED, 0.4); }
    }
  },
  // A delivery plan in 3D: bars that step forward, joined by their dependencies.
  plan(n, put) {
    const row = Array.from({ length: 7 }, (_, k) => { const x = -1.2 + k * 0.25, w = [0.8, 0.95, 0.62, 1.05, 0.7, 0.85, 0.55][k]; return { x, w, y: 0.95 - k * 0.32, z: 0.55 - k * 0.18 }; });
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.62) { const k = i % 7, b = row[k]; put(i, onBox([b.x + b.w / 2, b.y, b.z], [b.w / 2, 0.085, 0.1], 0.62), mix(SUN, RED, k / 7), 0.72); }
      else if (q < 0.8) { const k = i % 6, a = row[k], b = row[k + 1], t = R(), x0 = a.x + a.w, xs = b.x + 0.12, f = t * 2; const p: P = f < 1 ? [x0 + 0.14 * Math.sin(f * Math.PI), a.y - f * 0.16, a.z - f * 0.09] : [x0 + (xs - x0) * (f - 1), a.y - 0.16 - (f - 1) * 0.08, a.z - 0.09 - (f - 1) * 0.09]; put(i, p, WHITE, 0.75, t); }
      else if (q < 0.93) { const k = Math.floor(R() * 10), t = R(); put(i, R() < 0.5 ? [-1.35 + k * 0.3, -1.25, -0.8 + t * 1.6] : [-1.35 + t * 2.7, -1.25, -0.8 + (k / 9) * 1.6], AMBER, 0.32); }
      else { const d = row[6], b = ball(1), m = Math.abs(b[0]) + Math.abs(b[1]) + Math.abs(b[2]) || 1; put(i, [d.x + d.w + 0.24 + (b[0] / m) * 0.17, d.y + (b[1] / m) * 0.17, d.z + (b[2] / m) * 0.17], WHITE, 0.8); }
    }
  },
  // Two teams, one chain: interlocked rings with work passing round both.
  links(n, put) {
    for (let i = 0; i < n; i++) {
      const k = i % 2, t = R(), a = t * TAU, q = R();
      if (q > 0.93) { const s = onSphere(); put(i, [s[0] * 1.7, s[1] * 1.2, s[2] * 1.2], LEAF, 0.4); continue; }
      const strand = q < 0.4, b = strand ? a * 5 + Math.floor(R() * 4) * (TAU / 4) : R() * TAU, r = strand ? 0.2 : 0.17, m = 0.74 + Math.cos(b) * r, o = Math.sin(b) * r;
      const p: P = k ? [0.46 + Math.cos(a) * m, o, Math.sin(a) * m] : [-0.46 + Math.cos(a) * m, Math.sin(a) * m, o];
      put(i, p, k ? mix(SUN, AMBER, 0.5 + 0.5 * Math.sin(a)) : mix(GREEN, SKY, 0.5 + 0.5 * Math.sin(a)), strand ? 0.85 : 0.36, strand ? t : -1);
    }
  },
  // A core kept running by people and systems on three orbits.
  orbits(n, put) {
    const ring = (k: number, a: number, r = [0.72, 1.02, 1.32][k]): P => { const t = [0.35, -0.75, 1.15][k], x = Math.cos(a) * r, z = Math.sin(a) * r, y = z * Math.sin(t), c = Math.cos(k * 0.6), s = Math.sin(k * 0.6); return [x * c - y * s, x * s + y * c, z * Math.cos(t)]; };
    for (let i = 0; i < n; i++) {
      const q = R(), k = i % 3;
      if (q < 0.26) { const y = 1 - 2 * R(), a = Math.floor(R() * 16) / 16 * TAU, s = Math.sqrt(1 - y * y); put(i, R() < 0.5 ? [Math.cos(a) * s * 0.4, y * 0.4, Math.sin(a) * s * 0.4] : onSphere().map((c) => c * 0.4) as P, mix(SKY, WHITE, 0.35), 0.6); }
      else if (q < 0.6) { const t = R(), a = t * TAU, p = ring(k, a); put(i, [p[0] + (R() - 0.5) * 0.03, p[1] + (R() - 0.5) * 0.03, p[2]], spectrum(t), 0.8, t); }
      else if (q < 0.88) { const m = [3, 4, 5][k], j = Math.floor(R() * m), c = ring(k, ((j + k * 0.3) / m) * TAU), s = onSphere(), r = 0.12; put(i, [c[0] + s[0] * r, c[1] + s[1] * r, c[2] + s[2] * r], spectrum((j + k * 0.3) / m), 0.8); }
      else { const m = [3, 4, 5][k], j = Math.floor(R() * m), c = ring(k, ((j + k * 0.3) / m) * TAU), t = 0.35 + R() * 0.65; put(i, c.map((x) => x * t) as P, WHITE, 0.45, t); }
    }
  },
  // tracle.ai: a field of candidates, and the one who fits brought forward.
  crowd(n, put) {
    const seat = Array.from({ length: 17 }, (_, k): P => { const r = k < 5 ? 0 : k < 11 ? 1 : 2, m = [5, 6, 6][r], j = k - [0, 5, 11][r]; return [(j - (m - 1) / 2) * 0.5, 0.52 - r * 0.62, -0.5 + r * 0.22]; });
    for (let i = 0; i < n; i++) {
      const q = R(), k = i % 17;
      if (q < 0.5) { const p = onPerson(), c = seat[k]; put(i, [c[0] + p[0], c[1] + p[1], c[2] + p[2]], SKY, 0.42); }
      else if (q < 0.72) { const p = onPerson(); put(i, [p[0] * 2.1, -0.62 + p[1] * 2.1, 0.65 + p[2] * 2.1], mix(SUN, WHITE, 0.35), 0.95); }
      else if (q < 0.86) { const c = seat[k], t = R(); put(i, [c[0] * (1 - t), (c[1] + 0.5) * (1 - t) + 0.05 * t + Math.sin(t * Math.PI) * 0.12, c[2] * (1 - t) + 0.65 * t], mix(SKY, SUN, t), 0.6, t); }
      else { const t = R(), a = t * TAU, j = i % 2; put(i, near([Math.cos(a) * (0.56 + j * 0.13), 0.02 + Math.sin(a) * (0.86 + j * 0.13), 0.65], 0.02), j ? GREEN : SUN, 0.8, t); }
    }
  },
  // iQAudi: a lock scanned from top to bottom, ringed by the industries it serves.
  vault(n, put) {
    const node = (j: number): P => { const a = (j / 8) * TAU + 0.2; return [Math.cos(a) * 1.32, -0.05 + Math.sin(a) * 0.42, Math.sin(a) * 1.25]; };
    const hue = (j: number) => spectrum(j / 7);
    for (let i = 0; i < n; i++) {
      const q = R(), j = i % 8;
      if (q < 0.4) { const p = onBox([0, -0.32, 0], [0.62, 0.5, 0.26], 0.42); put(i, p, mix(AMBER, SUN, R()), 0.62, R() < 0.75 ? (0.95 - p[1]) / 2 : -1); }
      else if (q < 0.56) { // shackle
        const t = R(), a = R() * TAU, r = 0.085, L = 0.3, f = t * (L * 2 + Math.PI * 0.4), c = Math.cos(a) * r, z = Math.sin(a) * r;
        const p: P = f < L ? [-0.4 + c, 0.18 + f, z] : f > L + Math.PI * 0.4 ? [0.4 + c, 0.18 + (L * 2 + Math.PI * 0.4 - f), z] : (() => { const b = Math.PI - (f - L) / 0.4, m = 0.4 + c; return [Math.cos(b) * m, 0.48 + Math.sin(b) * m, z] as P; })();
        put(i, p, mix(SUN, WHITE, 0.35), 0.8, (0.95 - p[1]) / 2);
      } else if (q < 0.62) { const up = R() < 0.6, a = R() * TAU, r = Math.sqrt(R()) * 0.13; put(i, up ? [Math.cos(a) * r, -0.24 + Math.sin(a) * r, 0.28] : [(R() - 0.5) * 0.1, -0.32 - R() * 0.26, 0.28], WHITE, 1); }
      else if (q < 0.74) { const t = R(), a = t * TAU; put(i, near([Math.cos(a) * 1.32, -0.05 + Math.sin(a) * 0.42, Math.sin(a) * 1.25], 0.025), spectrum(Math.abs(t * 2 - 1)), 0.75, t); }
      else if (q < 0.88) { const c = node(j), s = onSphere(); put(i, [c[0] + s[0] * 0.1, c[1] + s[1] * 0.1, c[2] + s[2] * 0.1], hue(j), 0.85); }
      else { const c = node(j), t = R(); put(i, [c[0] * (1 - t * 0.6), c[1] + (-0.3 - c[1]) * t * 0.7, c[2] * (1 - t * 0.8)], hue(j), 0.75, t); }
    }
  },
  // Dengue: a phone reading a pulse.
  vitals(n, put) {
    const beat = (x: number) => { const u = (((x + 1.7) % 0.85) + 0.85) % 0.85 / 0.85, g = (c: number, w: number) => Math.exp(-(((u - c) / w) ** 2)); return 0.09 * g(0.22, 0.05) - 0.14 * g(0.4, 0.018) + 0.62 * g(0.45, 0.022) - 0.26 * g(0.51, 0.022) + 0.13 * g(0.72, 0.06); };
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.36) put(i, onBox([0, 0, 0], [0.58, 1.12, 0.075], 0.85), mix(RED, WHITE, 0.35), 0.6);
      else if (q < 0.72) { const t = R(), x = -1.3 + t * 2.6; put(i, near([x, -0.2 + beat(x), 0.16], 0.03), mix(SUN, RED, Math.abs(t * 2 - 1)), 0.95, t); }
      else if (q < 0.82) { const t = R(), a = t * TAU; put(i, near([Math.cos(a) * 0.34, 0.6 + Math.sin(a) * 0.34, 0.1], 0.02), WHITE, 0.8, t); }
      else if (q < 0.9) { const s = onSphere(); put(i, R() < 0.45 ? [s[0] * 0.11, 0.68 + s[1] * 0.12, 0.1 + s[2] * 0.1] : [s[0] * 0.2, 0.36 + Math.abs(s[1]) * 0.17, 0.1 + s[2] * 0.08], mix(RED, AMBER, 0.5), 0.85); }
      else { const s = onSphere(); put(i, [s[0] * 1.6, s[1] * 1.25, s[2] * 1.2], RED, 0.42); }
    }
  },
  // Video analytics: a camera, its field of view, and the people it finds.
  vision(n, put) {
    const eye: P = [-0.92, 1.0, 0], who: P[] = [[-0.15, -1.05, 0.3], [0.45, -1.05, -0.35], [0.95, -1.05, 0.35]], floor = (a: number, b: number): P => [-0.45 + a * 1.75, -1.05, (b - 0.5) * 1.6];
    for (let i = 0; i < n; i++) {
      const q = R(), k = i % 3;
      if (q < 0.2) { const b = onBox([0, 0, 0], [0.3, 0.13, 0.13], 0.6), c = 0.77, s = -0.64; put(i, [eye[0] - 0.16 + b[0] * c - b[1] * s, eye[1] + 0.13 + b[0] * s + b[1] * c, b[2]], WHITE, 0.8); }
      else if (q < 0.42) { const e = floor(i % 2, Math.floor(i / 2) % 2), t = R(); put(i, R() < 0.6 ? mix(eye, e, t) : mix(eye, floor(R(), R()), 0.15 + t * 0.8), GREEN, 0.55, t); }
      else if (q < 0.56) { const h = R() < 0.5, g = Math.floor(R() * 9) / 8, t = R(); put(i, h ? floor(g, t) : floor(t, g), LEAF, 0.4, h ? -1 : t); }
      else if (q < 0.8) { const p = onPerson(), c = who[k]; put(i, [c[0] + p[0] * 1.25, c[1] + p[1] * 1.25, c[2] + p[2] * 1.25], mix(GREEN, WHITE, 0.3), 0.8); }
      else { // corner brackets that lock on to each figure
        const c = who[k], sx = R() < 0.5 ? -1 : 1, sy = R() < 0.5 ? -1 : 1, t = R() * 0.14, h = R() < 0.5;
        put(i, near([c[0] + sx * (0.28 - (h ? t : 0)), c[1] + 0.42 + sy * (0.5 - (h ? 0 : t)), c[2]], 0.015), SUN, 0.95);
      }
    }
  },
  // Software testing: a cube of checks, run layer by layer, with a few defects caught.
  suite(n, put) {
    for (let i = 0; i < n; i++) {
      const k = i % 27, a = k % 3, b = Math.floor(k / 3) % 3, c = Math.floor(k / 9), bug = k === 11 || k === 25;
      const p = onBox([(a - 1) * 0.68, (b - 1) * 0.68, (c - 1) * 0.68], bug ? [0.26, 0.26, 0.26] : [0.21, 0.21, 0.21], 1);
      put(i, p, bug ? RED : mix(AMBER, SUN, b / 2), bug ? 1 : 0.62, !bug && R() < 0.5 ? (p[0] + p[1] + p[2] + 3) / 6 : -1);
    }
  },
  // About: Kuala Lumpur after dark, with Merdeka 118 at its centre.
  skyline(n, put) {
    const seg = LINES.flatMap((l) => l.slice(1).map((b, k) => [l[k], b] as const)), len = seg.map(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1])), sum = len.reduce((a, b) => a + b, 0);
    const wrap = (x: number, y: number, back: boolean): P => { const X = (x - 123.5) * 0.0092, half = 0.17 + ((y - 61) / 250) * 0.11; return [X, 1.32 - (y - TOP) * 0.0088, 0.2 * Math.sqrt(Math.max(0, 1 - (X / half) ** 2)) * (back ? -1 : 1)]; };
    const rest: [number, number, number, number][] = [[-1.15, -0.25, 0.14, 0.42], [-0.62, 0.3, 0.13, 0.32], [0.62, -0.3, 0.15, 0.5], [0.98, 0.2, 0.12, 0.62], [1.22, -0.35, 0.1, 0.3], [0.42, 0.55, 0.12, 0.24], [-0.4, -0.55, 0.12, 0.42], [-1.28, 0.4, 0.1, 0.24]];
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.4) { let r = R() * sum, k = 0; while (r > len[k] && k < len.length - 1) r -= len[k++]; const [a, b] = seg[k], t = R(), y = a[1] + (b[1] - a[1]) * t; put(i, near(wrap(a[0] + (b[0] - a[0]) * t, y, R() < 0.35), 0.008), mix(SUN, WHITE, 0.45), 0.85, (311 - y) / 288); }
      else if (q < 0.45) put(i, near([-0.06, 0.95 + R() * 0.37, 0], 0.014), WHITE, 1);
      else if (q < 0.57) { // the twin towers and their bridge
        const s = i % 2 ? 1 : -1, y = R(), step = Math.floor(y * 12) / 12, r = 0.11 * (1 - 0.75 * Math.max(0, step - 0.5) * 1.6), a = R() * TAU;
        put(i, R() < 0.05 ? [-0.9 + (R() - 0.5) * 0.2, -0.62, 0] : [-0.9 + s * 0.15 + Math.cos(a) * r, -1.22 + step * 1.25, Math.sin(a) * r], SKY, 0.62);
      } else if (q < 0.84) { const b = rest[i % 8], y = Math.floor(R() * b[3] / 0.05) * 0.05, e = onBox([b[0], 0, b[1]], [b[2], 0, b[2]], 0.9); put(i, R() < 0.3 ? onBox([b[0], -1.22 + b[3] / 1, b[1]], [b[2], b[3], b[2]], 1) : [e[0], -1.22 + y * 2, e[2]], mix(GREEN, SKY, (i % 8) / 8), 0.45); }
      else { const k = Math.floor(R() * 11), t = R(), h = R() < 0.5; put(i, h ? [-1.5 + k * 0.3, -1.23, -0.9 + t * 1.8] : [-1.5 + t * 3, -1.23, -0.9 + (k / 10) * 1.8], GREEN, 0.4, h ? -1 : t); }
    }
  },
  // Vision: an eye that keeps its focus.
  eye(n, put) {
    const lid = (x: number) => 0.74 * (1 - (x / 1.35) ** 2), bulge = (x: number, y: number) => 0.42 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / 1.9));
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.24) { const t = R(), x = -1.35 + t * 2.7, s = i % 2 ? 1 : -1, k = Math.floor(R() * 3) * 0.055; put(i, near([x, s * (lid(x) + k * (1 - Math.abs(x) / 1.5)), bulge(x, lid(x)) * 0.6], 0.012), mix(SUN, WHITE, 0.3), 0.8 - k * 5, t); }
      else if (q < 0.66) { const a = (Math.floor(R() * 72) / 72) * TAU, t = R(), r = 0.2 + t * 0.36; put(i, [Math.cos(a) * r, Math.sin(a) * r, bulge(r, 0) + 0.06 * (1 - t)], spectrum(t), 0.75, 1 - t); }
      else if (q < 0.78) { const a = R() * TAU, r = i % 2 ? 0.58 : 0.2; put(i, near([Math.cos(a) * r, Math.sin(a) * r, bulge(r, 0) + 0.02], 0.018), i % 2 ? GREEN : WHITE, 0.95, a / TAU); }
      else if (q < 0.94) { const a = (Math.floor(R() * 40) / 40) * TAU, r = 1.0 + R() * 0.5, t = (r - 1) / 0.5, y = Math.sin(a) * r; if (Math.abs(y) < lid(Math.cos(a) * r)) { put(i, near([Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.36], 0.02), GREEN, 0.7); } else put(i, [Math.cos(a) * r, y, 0], AMBER, 0.5, t); }
      else { const a = R() * TAU, r = Math.sqrt(R()) * 0.075; put(i, [-0.07 + Math.cos(a) * r * 0.6, 0.08 + Math.sin(a) * r * 0.6, 0.48], WHITE, 1); }
    }
  },
  // Mission: a mountain in contour lines, a route up it, and a flag at the top.
  summit(n, put) {
    const h = (x: number, z: number) => -1.1 + 1.95 * Math.exp(-(x * x + z * z) * 2.1) + 0.8 * Math.exp(-((x + 0.95) ** 2 + (z - 0.2) ** 2) * 5) + 0.62 * Math.exp(-((x - 0.9) ** 2 + (z + 0.15) ** 2) * 5) + 0.05 * Math.sin(x * 11 + z * 3) * Math.sin(z * 9 - x * 2);
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.72) { const along = R() < 0.5, g = -1.4 + Math.floor(R() * 30) * (2.8 / 29), t = -1.4 + R() * 2.8, x = along ? t : g, z = (along ? g : t) * 0.85, y = h(x, z); put(i, [x, y, z], mix(GREEN, WHITE, Math.max(0, Math.min(1, (y + 0.3) * 0.9))), 0.5); }
      else if (q < 0.88) { const t = R(), a = t * TAU * 1.8 + 0.6, r = 1.15 * (1 - t) ** 0.8, x = Math.cos(a) * r, z = Math.sin(a) * r; put(i, near([x, h(x, z) + 0.035, z], 0.018), mix(AMBER, SUN, t), 1, t); }
      else if (q < 0.92) put(i, near([0, 0.83 + R() * 0.5, 0], 0.012), WHITE, 0.95);
      else { const u = R(), v = R(); put(i, [u * 0.42, 1.1 + v * 0.23 + Math.sin(u * 7) * 0.025, Math.sin(u * 6) * 0.05], RED, 0.95, u); }
    }
  },
  // Group: four companies round one core.
  group(n, put) {
    const tint = [SKY, GREEN, AMBER, RED], at = (k: number): P => { const a = (k / 4) * TAU + 0.6; return [Math.cos(a) * 1.08, (k % 2 ? 0.22 : -0.16), Math.sin(a) * 1.08]; };
    for (let i = 0; i < n; i++) {
      const q = R(), k = i % 4, c = at(k);
      if (q < 0.18) { const s = onSphere(); put(i, s.map((v) => v * 0.3) as P, spectrum((s[0] + 1) / 2), 0.7); }
      else if (q < 0.54) { const lat = R() < 0.5, u = (Math.floor(R() * 9) + 0.5) / 9 * Math.PI, a = R() * TAU, r = 0.27; const s: P = lat ? [Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a)] : [Math.sin(a) * Math.cos(u), Math.cos(a), Math.sin(a) * Math.sin(u)]; put(i, [c[0] + s[0] * r, c[1] + s[1] * r, c[2] + s[2] * r], tint[k], 0.8); }
      else if (q < 0.66) { const t = R(), a = t * TAU; put(i, near([c[0] + Math.cos(a) * 0.42, c[1] + Math.sin(a) * 0.13, c[2] + Math.sin(a) * 0.4], 0.012), mix(tint[k], WHITE, 0.4), 0.7, t); }
      else if (q < 0.84) { const t = R(); put(i, near([c[0] * t, c[1] * t + Math.sin(t * Math.PI) * 0.16, c[2] * t], 0.02), mix(WHITE, tint[k], t), 0.8, t); }
      else { const t = R(), a = t * TAU; put(i, near([Math.cos(a) * 1.08, 0.03 + 0.19 * Math.sin(a * 2 + 0.4) * 0.4, Math.sin(a) * 1.08], 0.012), spectrum(Math.abs(t * 2 - 1)), 0.5, t); }
    }
  },
  // Research: a human hand and a robotic hand, one spark apart.
  reach(n, put) {
    for (let i = 0; i < n; i++) {
      const q = R(), robot = i % 2 === 1, turn = (p: P): P => (robot ? [0.05 - p[0], -p[1], p[2]] : [p[0] - 0.05, p[1], p[2]]);
      if (q < 0.86) {
        let r = R() * HAND_SUM, k = 0; while (r > HAND_LEN[k] && k < HAND.length - 1) r -= HAND_LEN[k++];
        const [a, b, ra, rb] = HAND[k], x = (p: P) => (p[0] + 1.85) / 1.85;
        if (robot) { // plates, joint rings and light running to the fingertip
          const g = R(), t = g < 0.34 ? (R() < 0.5 ? 0.04 : 0.96) : g < 0.75 ? 0.14 + R() * 0.72 : R(), p = g < 0.75 ? onLimb(a, b, ra * (g < 0.34 ? 1.16 : 0.92), rb * (g < 0.34 ? 1.16 : 0.92), t) : near(mix(a, b, t), 0.012);
          put(i, turn(p), g < 0.34 ? mix(SKY, WHITE, 0.55) : g < 0.75 ? SKY : GREEN, g < 0.34 ? 0.85 : g < 0.75 ? 0.42 : 0.95, g < 0.75 ? -1 : x(p));
        } else { const p = onLimb(a, b, ra, rb), rim = Math.abs(p[2]) < ra * 0.45; put(i, turn(p), mix(RED, SUN, Math.min(1, 0.25 + x(p) * 0.75)), rim ? 0.8 : 0.4, R() < 0.3 ? x(p) : -1); }
      } else if (q < 0.91) { const p = ball(0.075); put(i, p, WHITE, 1); }
      else { const k = i % 4, t = R(), a = t * TAU, r = 0.2 + k * 0.17; put(i, near([Math.cos(a) * r * 0.35, Math.sin(a) * r, Math.cos(a) * r], 0.012), spectrum(t), 0.75 - k * 0.13, t); }
    }
  },
  // The partnership: a quantum computer, signals running down its wiring to the qubits.
  qubit(n, put) {
    const Y = [1.12, 0.62, 0.17, -0.23, -0.57], W = [0.98, 0.84, 0.69, 0.54, 0.41];
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.42) { // gold plates
        const k = i % 5, a = R() * TAU, e = R(), r = e < 0.6 ? W[k] : W[k] * Math.sqrt(R()); put(i, [Math.cos(a) * r, Y[k] + (e < 0.6 ? (R() - 0.5) * 0.06 : 0.03 * (R() < 0.5 ? -1 : 1)), Math.sin(a) * r], mix(AMBER, SUN, R()), e < 0.6 ? 0.85 : 0.32);
      } else if (q < 0.55) { const k = i % 4, a = (Math.floor(R() * 6) / 6) * TAU + 0.3, r = W[k + 1] * 0.9, t = R(); put(i, near([Math.cos(a) * r, Y[k] + (Y[k + 1] - Y[k]) * t, Math.sin(a) * r], 0.025), mix(SUN, WHITE, 0.4), 0.7); }
      else if (q < 0.78) { // looped wires between the plates
        const k = i % 4, m = Math.floor(R() * 12), t = R(), a = (m / 12) * TAU, r = W[k + 1] * (0.5 + 0.2 * (m % 2)) + 0.13 * Math.sin(t * Math.PI) + 0.045 * Math.sin(t * TAU * 2);
        put(i, near([Math.cos(a) * r, Y[k] + (Y[k + 1] - Y[k]) * t + 0.05 * Math.sin(t * TAU * 2), Math.sin(a) * r], 0.008), m % 3 ? SKY : WHITE, 0.75, (k + t) / 4);
      } else if (q < 0.86) { const p = onBox([0, -0.86, 0], [0.17, 0.22, 0.17], 0.8); put(i, p, mix(SUN, WHITE, 0.3), 0.8); }
      else if (q < 0.9) { const j = i % 9, s = onSphere(); put(i, [((j % 3) - 1) * 0.11 + s[0] * 0.035, -0.86 + (Math.floor(j / 3) - 1) * 0.13 + s[1] * 0.035, 0.19 + s[2] * 0.035], SKY, 1); }
      else { const k = i % 3, t = R(), a = t * TAU, r = 0.42 + k * 0.09, tl = [0.35, 1.25, -0.75][k]; put(i, near([Math.cos(a) * r, -0.86 + Math.sin(a) * r * Math.sin(tl), Math.sin(a) * r * Math.cos(tl)], 0.01), [SKY, GREEN, RED][k], 0.85, t); }
    }
  },
  // Talent: people around a tree they feed. Its roots are circuits and its crown holds every petal colour.
  tree(n, put) {
    // Boughs curve from the top of the trunk to clusters of leaves spread evenly over a dome.
    const trunk = (t: number): P => [0.05 * Math.sin(t * 4), -0.95 + t * 0.85, 0], h = (y: number) => (y + 0.95) / 2.2;
    const tip = Array.from({ length: 44 }, (_, k): P => { const y = 1 - ((k + 0.5) / 44) * 1.35, a = k * 2.39996, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r * 0.98, 0.42 + y * 0.72, Math.sin(a) * r * 0.98]; });
    const bough = (k: number, t: number): P => { const o = trunk(0.72 + (k % 5) * 0.07), c = tip[k], u = t * t; return [o[0] + (c[0] - o[0]) * (t * 0.45 + u * 0.55), o[1] + (c[1] - o[1]) * (t * 1.25 - u * 0.25), o[2] + (c[2] - o[2]) * (t * 0.45 + u * 0.55)]; };
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.1) { const t = R(), a = R() * TAU, r = 0.1 + 0.07 * (1 - t) ** 3, c = trunk(t); put(i, [c[0] + Math.cos(a) * r, c[1], Math.sin(a) * r], mix(AMBER, SUN, R() * 0.5), 0.75, R() < 0.6 ? h(c[1]) : -1); }
      else if (q < 0.26) { const t = R(), p = near(bough(i % 44, t), 0.05 * (1 - t) + 0.012); put(i, p, mix(AMBER, GREEN, t), 0.75, h(p[1])); }
      else if (q < 0.7) { const k = i % 44, c = tip[k], b = ball(0.19); put(i, [c[0] + b[0], c[1] + b[1], c[2] + b[2]], k % 3 ? mix(GREEN, WHITE, R() * 0.25) : spectrum(((k * 0.37) % 1)), k % 3 ? 0.5 : 0.75); }
      else if (q < 0.84) { // roots: straight runs with square turns, ending in nodes
        const k = i % 14, a = (k / 14) * TAU, R1 = 0.45 + (k % 3) * 0.12, t = R(), bend = (k % 2 ? 1 : -1) * 0.22; let r = t * 2 * R1, s = 0;
        if (t > 0.5) { s = Math.min(1, (t - 0.5) * 5) * bend; r = R1 + Math.max(0, t - 0.7) * 1.6; }
        put(i, near([Math.cos(a) * r - Math.sin(a) * s, -0.97, Math.sin(a) * r + Math.cos(a) * s], t > 0.97 ? 0.08 : 0.014), k % 2 ? SKY : SUN, 0.8, 1 - t);
      } else { const a = ((i % 6) / 6) * TAU + 0.4, p = onPerson(); put(i, [Math.cos(a) * 0.98 + p[0] * 0.75, -0.96 + p[1] * 0.75, Math.sin(a) * 0.98 + p[2] * 0.75], spectrum((i % 6) / 5), 0.75); }
    }
  },
  // Research Program: a robotic arm holding up the atom it is building.
  arm(n, put) {
    const J: P[] = [[-0.62, -1.0, 0], [-0.62, -0.5, 0], [-0.98, 0.5, 0], [0.2, 1.02, 0], [0.48, 0.62, 0]], C: P = [0.62, -0.12, 0], width = [0.17, 0.14, 0.11, 0.075];
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.4) { const k = [1, 1, 2, 2, 0, 3][i % 6], g = R(), t = g < 0.3 ? (R() < 0.5 ? 0.1 : 0.9) : R(), w = width[k]; put(i, g < 0.8 ? onLimb(J[k], J[k + 1], w, w * 0.82, t) : near(mix(J[k], J[k + 1], t), 0.03), g < 0.3 ? WHITE : g < 0.8 ? SKY : SUN, g < 0.8 ? 0.6 : 1, g < 0.8 ? -1 : (k + t) / 4); }
      else if (q < 0.54) { const c = J[1 + (i % 3)], a = R() * TAU, z = R() < 0.5 ? -1 : 1, r = [0.24, 0.2, 0.15][i % 3] * (R() < 0.6 ? 1 : 0.5); put(i, [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z * 0.17], mix(AMBER, SUN, 0.5), 0.8); }
      else if (q < 0.62) { const a = R() * TAU, k = Math.floor(R() * 3), r = 0.46 - k * 0.09; put(i, [-0.62 + Math.cos(a) * r, -1.22 + k * 0.1, Math.sin(a) * r], SKY, 0.65); }
      else if (q < 0.69) { const s = i % 2 ? 1 : -1, t = R(), a: P = [0.5, 0.58, 0], m: P = [0.56 + s * 0.24, 0.42, 0], e: P = [0.6 + s * 0.14, 0.16, 0]; put(i, t < 0.45 ? onLimb(a, m, 0.04, 0.035) : onLimb(m, e, 0.035, 0.025), WHITE, 0.8); }
      else if (q < 0.79) { const j = i % 7, a = j * 2.4, c: P = j ? [Math.cos(a) * 0.09, (j / 3.5 - 1) * 0.09, Math.sin(a) * 0.09] : [0, 0, 0], s = onSphere(); put(i, [C[0] + c[0] + s[0] * 0.065, C[1] + c[1] + s[1] * 0.065, C[2] + c[2] + s[2] * 0.065], j % 2 ? RED : SUN, 0.95); }
      else if (q < 0.95) { const k = i % 3, t = R(), a = t * TAU, x = Math.cos(a) * 0.62, y = Math.sin(a) * 0.2, o = (k / 3) * Math.PI + 0.3, e = Math.sin(a) * 0.52, node = R() < 0.2; const b = node ? ball(0.05) : [0, 0, 0]; const u = node ? k * 2.1 : a, X = node ? Math.cos(u) * 0.62 : x, V2 = node ? Math.sin(u) * 0.2 : y, Z = node ? Math.sin(u) * 0.52 : e; put(i, [C[0] + X * Math.cos(o) - V2 * Math.sin(o) + b[0], C[1] + X * Math.sin(o) + V2 * Math.cos(o) + b[1], Z + b[2]], [GREEN, SKY, AMBER][k], 0.9, node ? -1 : t); }
      else { const k = Math.floor(R() * 9), t = R() * 2 - 1, g = -1 + k * 0.25; put(i, R() < 0.5 ? [t * 1.3, -1.24, g] : [g * 1.3, -1.24, t], SKY, 0.4); }
    }
  },
  // Internship: a rocket leaving the pad.
  launch(n, put) {
    const lean = 0.42, tilt = (p: P): P => [p[0] * Math.cos(lean) + p[1] * Math.sin(lean), p[1] * Math.cos(lean) - p[0] * Math.sin(lean), p[2]];
    const wide = (y: number) => (y > 0.35 ? 0.27 * Math.sqrt(Math.max(0, 1 - ((y - 0.35) / 0.85) ** 1.7)) : 0.27 - 0.075 * ((0.35 - y) / 0.8) ** 2);
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.4) { const g = R(), y = g < 0.35 ? [-0.44, -0.3, 0.32, 0.72][i % 4] : -0.45 + R() * 1.65, a = g > 0.7 ? (Math.floor(R() * 10) / 10) * TAU : R() * TAU, r = wide(y); put(i, tilt([Math.cos(a) * r, y, Math.sin(a) * r]), y > 0.72 ? RED : mix(WHITE, SKY, 0.15), g < 0.35 || g > 0.7 ? 0.85 : 0.38); }
      else if (q < 0.47) { const a = R() * TAU, r = R() < 0.7 ? 0.125 : Math.sqrt(R()) * 0.1; put(i, tilt([Math.cos(a) * r, 0.3 + Math.sin(a) * r, 0.27]), r > 0.11 ? SUN : SKY, 1); }
      else if (q < 0.59) { const k = i % 3, a = (k / 3) * TAU + 0.5, u = R(), v = R(), e = R() < 0.5, r = 0.2 + (e ? 1 : u) * 0.3, y = -0.05 - (e ? 1 : u) * 0.42 - v * 0.24 * (e ? 1 : 1 - u * 0.3); put(i, tilt([Math.cos(a) * r, y, Math.sin(a) * r]), mix(RED, AMBER, u), e ? 0.9 : 0.55); }
      else if (q < 0.84) { const t = R() ** 0.8, a = R() * TAU, r = Math.sqrt(R()) * (0.11 + 0.3 * t) * (1 - 0.35 * t); put(i, tilt([Math.cos(a) * r, -0.5 - t * 1.15, Math.sin(a) * r]), t < 0.25 ? mix(WHITE, SUN, t * 4) : mix(SUN, RED, (t - 0.25) / 0.75), 1 - t * 0.55, t); }
      else if (q < 0.93) { const k = i % 2, t = R(), a = t * TAU, r = 1.05 + k * 0.25, y = Math.sin(a) * r; put(i, near([Math.cos(a) * r, 0.05 + y * (k ? 0.34 : -0.2), y * 0.9], 0.014), spectrum(Math.abs(t * 2 - 1)), 0.75, t); }
      else { const s = onSphere(), r = 1.1 + R() * 0.45; put(i, [s[0] * r, s[1] * r, s[2] * r], WHITE, 0.6); }
    }
  },
  // Chapter: Malaysia, with a light over Kuala Lumpur.
  malaysia(n, put) {
    const at = (lon: number, lat: number, y = 0): P => [(lon - 109.4) * 0.142, y, -(lat - 4.05) * 0.142], KL = at(101.69, 3.14);
    const edge = MALAYSIA.flatMap((r) => Array.from({ length: r.length / 2 }, (_, k) => { const j = (k * 2 + 2) % r.length; return [r[k * 2] / 100, r[k * 2 + 1] / 100, r[j] / 100, r[j + 1] / 100]; }));
    const long = edge.map(([a, b, c, d]) => Math.hypot(c - a, d - b)), sum = long.reduce((a, b) => a + b, 0);
    const inside = (x: number, y: number) => edge.reduce((c, [a, b, d, e]) => ((b > y) !== (e > y) && x < ((d - a) * (y - b)) / (e - b) + a ? !c : c), false);
    const land: [number, number][] = []; for (let x = 99.6; x < 119.4; x += 0.17) for (let y = 0.8; y < 7.5; y += 0.17) if (inside(x, y)) land.push([x, y]);
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.4) { let r = R() * sum, k = 0; while (r > long[k] && k < edge.length - 1) r -= long[k++]; const [a, b, c, d] = edge[k], t = r / (long[k] || 1), deep = R() < 0.3; put(i, near(at(a + (c - a) * t, b + (d - b) * t, deep ? -R() * 0.16 : 0), 0.008), deep ? RED : mix(SUN, WHITE, 0.25), deep ? 0.5 : 0.95); }
      else if (q < 0.7) { const [x, y] = land[Math.floor(R() * land.length)]; put(i, at(x, y), mix(SUN, AMBER, Math.min(1, Math.hypot(x - 101.69, y - 3.14) / 14)), 0.5); }
      else if (q < 0.79) { const t = R(), r = 0.022 * (1 - t); put(i, [KL[0] + (R() - 0.5) * r * 2, t * 0.85, KL[2] + (R() - 0.5) * r * 2], mix(WHITE, SKY, t), 1, t); }
      else if (q < 0.82) { const b = ball(0.07); put(i, [KL[0] + b[0], 0.88 + b[1], KL[2] + b[2]], WHITE, 1); }
      else if (q < 0.88) { const b = i % 2 ? at(110.34, 1.55) : at(116.07, 5.98), t = R(); put(i, near([KL[0] + (b[0] - KL[0]) * t, Math.sin(t * Math.PI) * (i % 2 ? 0.34 : 0.55), KL[2] + (b[2] - KL[2]) * t], 0.01), mix(SKY, SUN, t), 0.85, t); }
      else if (q < 0.96) { const k = i % 6, a = R() * TAU, r = 0.12 + k * 0.11; put(i, [KL[0] + Math.cos(a) * r, 0.015, KL[2] + Math.sin(a) * r], mix(SKY, WHITE, 0.2), 0.95 - k * 0.12, 1 - k / 6); }
      else { const [x, y] = land[Math.floor(R() * land.length)], p = at(x, y, R() * 0.75); put(i, p, spectrum(R()), 0.6, p[1]); }
    }
  },
  // Angel round: one unit of investment, as a coin that reads USD 1,000. It sways and never turns its back.
  coin(n, put) {
    const arc = (x: number, y: number, rx: number, ry: number, a: number, b: number): [number, number][] => Array.from({ length: 25 }, (_, k) => { const t = ((a + ((b - a) * k) / 24) * Math.PI) / 180; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; });
    const zero = (x: number) => arc(x, -0.05, 0.17, 0.28, 0, 360);
    const big: [number, number][][] = [[[-0.8, 0.1], [-0.67, 0.23], [-0.67, -0.33]], [[-0.8, -0.33], [-0.54, -0.33]], [[-0.4, -0.28], [-0.46, -0.45]], zero(-0.13), zero(0.29), zero(0.71)];
    const small: [number, number][][] = [
      [[-0.36, 0.74], [-0.36, 0.6], ...arc(-0.26, 0.6, 0.1, 0.08, 180, 360), [-0.16, 0.74]],
      [...arc(0, 0.688, 0.085, 0.055, 30, 270), ...arc(0, 0.577, 0.085, 0.057, 90, -150)],
      [[0.17, 0.52], [0.17, 0.74], ...arc(0.2, 0.63, 0.16, 0.11, 90, -90), [0.17, 0.52]],
    ];
    const cut = (lines: [number, number][][]) => lines.flatMap((l) => l.slice(1).map((b, k) => [l[k], b, Math.hypot(b[0] - l[k][0], b[1] - l[k][1])] as const));
    const B = cut(big), T = cut(small), pick = (s: typeof B) => { let r = R() * s.reduce((a, e) => a + e[2], 0); for (const e of s) { if (r <= e[2]) return e; r -= e[2]; } return s[0]; };
    for (let i = 0; i < n; i++) {
      const q = R(), side = i % 2 ? 1 : -1;
      if (q < 0.5) { const large = q < 0.38, [a, b] = pick(large ? B : T), t = R(), d = large ? 0.055 : 0.022; put(i, [(a[0] + (b[0] - a[0]) * t + (R() - 0.5) * d), a[1] + (b[1] - a[1]) * t + (R() - 0.5) * d, 0.11], mix(SUN, WHITE, 0.45), 1); }
      else if (q < 0.7) { const a = R() * TAU, r = i % 4 < 2 ? 1.1 : 0.98; put(i, [Math.cos(a) * r, Math.sin(a) * r, 0.1 * side], mix(AMBER, SUN, R()), 0.95, a / TAU); }
      else if (q < 0.84) { const a = (Math.floor(R() * 90) / 90) * TAU; put(i, [Math.cos(a) * 1.12, Math.sin(a) * 1.12, (R() - 0.5) * 0.2], AMBER, 0.7); }
      else if (q < 0.92) { const a = R() * TAU, r = Math.sqrt(R()) * 0.96; put(i, [Math.cos(a) * r, Math.sin(a) * r, 0.09 * side], AMBER, 0.22); }
      else { const a = R() * TAU, r = 1.3 + R() * 0.35; put(i, [Math.cos(a) * r, Math.sin(a) * r * 0.25, Math.sin(a) * r], spectrum(a / TAU), 0.6, a / TAU); }
    }
  },
  // The minimum: USD 1,000 as a stack of ten.
  ten(n, put) {
    for (let i = 0; i < n; i++) {
      const k = i % 10, y = -1.12 + k * 0.25, a = R() * TAU, q = R(), c = mix(SKY, spectrum(k / 9), 0.55), x = Math.sin(k * 1.9) * 0.05;
      if (q < 0.5) { const top = R() < 0.6; put(i, [x + Math.cos(a) * 0.72, y + (top ? 0.07 : -0.05), Math.sin(a) * 0.72], mix(c, WHITE, top ? 0.35 : 0), 0.9, a / TAU); }
      else if (q < 0.72) { const b = (Math.floor(R() * 60) / 60) * TAU; put(i, [x + Math.cos(b) * 0.72, y + (R() - 0.5) * 0.12, Math.sin(b) * 0.72], c, 0.6); }
      else if (q < 0.94) { const r = Math.sqrt(R()) * 0.7; put(i, [x + Math.cos(a) * r, y + 0.07, Math.sin(a) * r], c, k === 9 ? 0.7 : 0.25); }
      else { const t = R(); put(i, [Math.cos(t * TAU * 2) * 1.05, -1.2 + t * 2.5, Math.sin(t * TAU * 2) * 1.05], WHITE, 0.6, t); }
    }
  },
  // The allocation: one lit unit among the many that make up the round.
  units(n, put) {
    for (let i = 0; i < n; i++) {
      const lit = R() < 0.12, k = lit ? 17 : i % 25, x = k % 5, y = Math.floor(k / 5);
      if (!lit && k === 17) { const u = R(); put(i, [-1.5 + u * 3, (i % 6 - 2.5) * 0.5, 0], WHITE, 0.4, u); continue; }
      const c: P = [(x - 2) * 0.5, (y - 2) * 0.5, 0], t = (x + y) / 8;
      if (R() < 0.93) put(i, onBox(lit ? [c[0], c[1], 0.45] : c, lit ? [0.23, 0.23, 0.23] : [0.17, 0.17, 0.17], 0.8), lit ? mix(SUN, WHITE, 0.4) : mix(GREEN, WHITE, t * 0.25), lit ? 1 : 0.5);
      else { const u = R(); put(i, [-1.5 + u * 3, c[1] + 0.23, c[2]], WHITE, 0.5, u); }
    }
  },
  // The 20% for angel investors: a ring in five parts, with one part lifted out and lit.
  fifth(n, put) {
    for (let i = 0; i < n; i++) {
      const lit = R() < 0.32, k = lit ? 0 : 1 + Math.floor(R() * 4), gap = 0.04, u = R(), mid = Math.PI / 2 - 0.62;
      const a = mid - (k + (R() < 0.3 ? (R() < 0.5 ? -0.5 + gap : 0.5 - gap) : (u - 0.5) * (1 - gap * 2))) * (TAU / 5), e = R();
      const r = e < 0.36 ? 1.12 : e < 0.66 ? 0.62 : 0.62 + R() * 0.5, out = lit ? 0.26 : 0, z = (R() < 0.5 ? 1 : -1) * (e < 0.66 && R() < 0.5 ? R() : 1) * (lit ? 0.2 : 0.13);
      put(i, [Math.cos(a) * r + Math.cos(mid) * out, Math.sin(a) * r + Math.sin(mid) * out, z], lit ? mix(AMBER, SUN, R()) : mix(rgb("#8f5a1c"), WHITE, 0.12), lit ? 1 : e < 0.66 ? 0.6 : 0.34);
    }
  },
  // The fundraising target: five columns climbing to a bright ring.
  target(n, put) {
    for (let i = 0; i < n; i++) {
      const q = R(), k = i % 5, x = -1.05 + k * 0.46, h = 0.38 * (k + 1);
      if (q < 0.68) { const p = onBox([x, -1.15 + h / 2, 0], [0.16, h / 2, 0.16], 0.72); put(i, p, mix(RED, SUN, Math.max(0, (p[1] + 1.15) / 2.1)), 0.85); }
      else if (q < 0.84) { const t = R(); put(i, near([-1.35 + t * 2.15, -0.72 + t * 1.78, 0.02], 0.02), mix(AMBER, WHITE, t), 1, t); }
      else if (q < 0.96) { const a = R() * TAU, r = [0.1, 0.22, 0.34][i % 3]; put(i, near([0.8 + Math.cos(a) * r, 1.05 + Math.sin(a) * r, 0], 0.014), i % 3 === 1 ? WHITE : SUN, 1, a / TAU); }
      else { const t = R() * 2 - 1; put(i, R() < 0.5 ? [t * 1.4, -1.16, -0.5 + (i % 4) * 0.33] : [-1.4 + (i % 9) * 0.35, -1.16, t * 0.5], RED, 0.5); }
    }
  },
  // The road to 2030: leaps from year to year, rising to a flag.
  leap(n, put) {
    const at = (k: number): P => [-1.2 + k * 0.58, -0.95 + k * 0.3, 0];
    for (let i = 0; i < n; i++) {
      const q = R(), k = i % 5, c = at(k), a = R() * TAU;
      if (q < 0.34) { const r = R() < 0.6 ? 0.23 : Math.sqrt(R()) * 0.23; put(i, [c[0] + Math.cos(a) * r, c[1], Math.sin(a) * r], spectrum(k / 4), 0.95, a / TAU); }
      else if (q < 0.54) { const b = (Math.floor(R() * 14) / 14) * TAU, y = -1.25 + R() * (c[1] + 1.25); put(i, [c[0] + Math.cos(b) * 0.21, y, Math.sin(b) * 0.21], spectrum(k / 4), 0.36, (y + 1.25) / 1.6); }
      else if (q < 0.8) { const j = i % 4, p = at(j), z = at(j + 1), t = R(); put(i, near([p[0] + (z[0] - p[0]) * t, p[1] + (z[1] - p[1]) * t + Math.sin(t * Math.PI) * 0.5, 0], 0.022), mix(SUN, WHITE, 0.4), 1, (j + t) / 4); }
      else if (q < 0.84) put(i, near([at(4)[0], at(4)[1] + R() * 0.85, 0], 0.014), WHITE, 0.95);
      else if (q < 0.93) { const u = R(), v = R(); put(i, [at(4)[0] + u * 0.44, at(4)[1] + 0.58 + v * 0.26 + Math.sin(u * 7) * 0.025, Math.sin(u * 6) * 0.05], GREEN, 1, u); }
      else { const g = Math.floor(R() * 8), t = R() * 2 - 1; put(i, R() < 0.5 ? [t * 1.5, -1.26, -0.7 + g * 0.2] : [-1.5 + g * 0.43, -1.26, t * 0.7], GREEN, 0.4); }
    }
  },
  // Home: an AI mind. Points sit on the joints of the mesh and network drawn by the engine.
  mind(n, put) {
    const { skin, brain } = mind();
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.2) { const p = skin[i % skin.length]; put(i, near(p, 0.012), skinTone(p), 0.75); }
      else if (q < 0.46) { const p = brain[i % brain.length]; put(i, near(p, 0.022 + 0.02 * R()), petal((p[0] + 0.6) / 1.3), 0.7); }
      else if (q < 0.62) { const a = skin[i % skin.length], b = skin[Math.floor(R() * skin.length)], t = R() * 0.2; put(i, near(mix(a, b, t), 0.02), skinTone(a), 0.28); }
      else if (q < 0.76) { const a = brain[i % brain.length], b = brain[Math.floor(R() * brain.length)], t = R(); put(i, near(mix(a, b, t), 0.01), petal((a[0] + 0.6) / 1.3), 0.3, t); }
      else if (q < 0.93) { const t = R(), x = -5.2 + t * 7.2; put(i, [x, -1.15 - R() * 0.6, (R() - 0.5) * 0.7], spectrum(t), 0.4, t); }
      else { const a = R() * TAU, r = 1.35 + R() * 0.7; put(i, [Math.cos(a) * r, 0.2 + Math.sin(a) * r * 0.95, (R() - 0.5) * 0.8], spectrum(a / TAU), 0.4); }
    }
  },
  // Why ALAM: a cut diamond, seven strengths as its light.
  gem(n, put) {
    const ring = (r: number, y: number, off = 0) => Array.from({ length: 8 }, (_, k): P => [Math.cos((k + off) / 8 * TAU) * r, y, Math.sin((k + off) / 8 * TAU) * r]);
    const top = ring(0.62, 0.72), mid = ring(1.12, 0.3, 0.5), low: P = [0, -1.12, 0], E: [P, P][] = [], F: [P, P, P][] = [];
    for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; E.push([top[k], top[j]], [mid[k], mid[j]], [top[k], mid[k]], [top[j], mid[k]], [mid[k], low]); F.push([top[k], top[j], mid[k]], [mid[k], mid[j], top[j]], [mid[k], mid[j], low]); }
    const hue = (p: P) => spectrum(0.5 + Math.atan2(p[2], p[0]) / TAU);
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.55) { const [a, b] = E[i % E.length], t = R(), p = near(mix(a, b, t), 0.014); put(i, p, mix(hue(p), WHITE, 0.35), 0.9, t); }
      else if (q < 0.88) { const [a, b, c] = F[i % F.length]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const p = a.map((x, k) => x + (b[k] - x) * u + (c[k] - x) * v) as P; put(i, p, hue(p), 0.36); }
      else { const k = i % 7, a = (k / 7) * TAU, t = R(), r = 0.2 + t * 1.35; put(i, [Math.cos(a) * r, 0.3 + (t - 0.3) * 0.5, Math.sin(a) * r], spectrum(k / 6), 0.6, t); }
    }
  },
};

export function build(name: ShapeName, n: number): Float32Array {
  const o = new Float32Array(n * 7);
  const put = (i: number, p: P, c: P, k = 1, flow = -1) => { o.set([p[0], p[1], p[2], c[0] * k, c[1] * k, c[2] * k, flow], i * 7); };
  if (name in SERVICE) SERVICE[name as ServiceShape](n, put);
  else if (name === "lotus") {
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.62) {
        const k = i % 5, edge = R() < 0.45, u = R(), v = edge ? (R() < 0.5 ? 0 : 1) : R();
        put(i, onPetal(k, u, v), rgb(PETALS[k].to), edge ? 0.9 : 0.4, edge ? u : -1);
      } else if (q < 0.7) { const k = i % 5; put(i, onDot(k, Math.sqrt(R()), R() * TAU), rgb(DOTS[k].fill), 0.7); }
      else if (q < 0.8) { const u = R(); put(i, onRibbon(i % 3, u, R()), LEAF, 0.6, u); }
      else { // pollen drifting around the flower
        const a = R() * TAU, r = 1.25 + Math.pow(R(), 1.6) * 1.9;
        put(i, [Math.cos(a) * r, 0.2 + Math.sin(a) * r * 0.8, (R() - 0.5) * 1.8], spectrum(0.5 + Math.cos(a) * 0.5), 0.55);
      }
    }
  } else if (name === "wave") {
    const cols = Math.round(Math.sqrt(n * 2.6)), rows = Math.floor(n / cols);
    for (let i = 0; i < n; i++) {
      const x = (i % cols) / cols, z = Math.floor(i / cols) / rows;
      put(i, [(x - 0.5) * 7, 0, (z - 0.5) * 3.4], spectrum(x), 0.65);
    }
  } else if (name === "helix") {
    for (let i = 0; i < n; i++) {
      const k = i % 7, s = R() * 2 - 1, a = s * 3.4 + (k / 7) * TAU, r = 0.34 + 0.42 * s * s + (R() - 0.5) * 0.035;
      put(i, [s * 2.1, Math.cos(a) * r, Math.sin(a) * r], spectrum(k / 6), 0.75, (s + 1) / 2);
    }
  } else if (name === "network") {
    const layers = [5, 8, 10, 8, 5].map((m, l) => Array.from({ length: m }, (_, j): P => {
      const a = (j / m) * TAU + l * 0.4, r = [0.55, 0.85, 1, 0.85, 0.55][l];
      return [(l - 2) * 0.62, Math.cos(a) * r, Math.sin(a) * r];
    }));
    const edges: [P, P, number][] = [];
    for (let l = 0; l < 4; l++) for (const a of layers[l]) for (const b of layers[l + 1]) if (R() < 0.38) edges.push([a, b, l]);
    for (let i = 0; i < n; i++) {
      if (R() < 0.36) { const l = Math.floor(R() * 5), m = layers[l][Math.floor(R() * layers[l].length)], b = ball(0.055); put(i, [m[0] + b[0], m[1] + b[1], m[2] + b[2]], spectrum(l / 4), 0.8); }
      else { const [a, b, l] = edges[Math.floor(R() * edges.length)], t = R(); put(i, a.map((c, k) => c + (b[k] - c) * t) as P, spectrum((l + t) / 4), 0.5, (l + t) / 4); }
    }
  } else if (name === "globe") {
    const bin = atob(LAND), land = bin.length / 2;
    const arcs: [number, number][] = [[0, 1], [0, 2], [2, 1]];
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.68) {
        const k = Math.floor(R() * land), la = bin.charCodeAt(k * 2) - 90, lo = bin.charCodeAt(k * 2 + 1) * 1.5 - 180;
        put(i, sph(la + (R() - 0.5) * 0.7, lo + (R() - 0.5) * 0.7), LEAF, 0.55);
      } else if (q < 0.78) { const h = HUBS[i % 3], a = R() * TAU, r = R() < 0.6 ? Math.sqrt(R()) * 1.6 : 4.5; put(i, sph(h[0] + Math.cos(a) * r, h[1] + (Math.sin(a) * r) / Math.cos((h[0] * Math.PI) / 180), 1.012), rgb(h[2]), 1); }
      else if (q < 0.93) {
        const [a, b] = arcs[i % 3], t = R(), ca = rgb(HUBS[a][2]), cb = rgb(HUBS[b][2]);
        put(i, route(a, b, t), ca.map((c, k) => c + (cb[k] - c) * t) as P, 0.8, t);
      } else { const a = R() * TAU, r = 1.35 + R() * 0.5; put(i, [Math.cos(a) * r, (R() - 0.5) * 0.05, Math.sin(a) * r], spectrum(a / TAU), 0.35); }
    }
  } else if (name === "hubs") {
    // The globe seen close up: most light on the side the tour visits, each office's land in its own colour under a beam.
    const bin = atob(LAND), reach = [7, 5, 10], legs: [number, number][] = [[0, 1], [1, 2], [0, 2]], tints = HUBS.map((h) => rgb(h[2]));
    const land: [number, number][] = [], near: [number, number][] = [];
    for (let k = 0; k < bin.length; k += 2) {
      const d: [number, number] = [bin.charCodeAt(k) - 90, bin.charCodeAt(k + 1) * 1.5 - 180]; land.push(d);
      if (d[0] > -38 && d[0] < 72 && d[1] > -25 && d[1] < 150) near.push(d);
    }
    for (let i = 0; i < n; i++) {
      const q = R();
      if (q < 0.74) {
        const from = q < 0.58 ? near : land, d = from[Math.floor(R() * from.length)], la = d[0] + (R() - 0.5) * 1.6, lo = d[1] + (R() - 0.5) * 1.3;
        let c = LEAF, k = 0.6;
        HUBS.forEach((h, j) => {
          const g = Math.exp(-(((la - h[0]) ** 2 + ((lo - h[1]) * Math.cos((la * Math.PI) / 180)) ** 2) / reach[j] ** 2));
          c = c.map((v, m) => v + (tints[j][m] - v) * g) as P; k += g * 0.45;
        });
        put(i, sph(la, lo), c, k);
      } else if (q < 0.84) {
        const j = i % 3, h = HUBS[j], a = R() * TAU, beam = R() < 0.4, r = beam ? 0.12 : [1.1, 2.6, 4.4][Math.floor(R() * 3)];
        put(i, sph(h[0] + Math.cos(a) * r, h[1] + (Math.sin(a) * r) / Math.cos((h[0] * Math.PI) / 180), beam ? 1 + R() ** 1.6 * 0.2 : 1.006), tints[j], beam ? 0.9 : 0.75);
      } else if (q < 0.97) {
        const [a, b] = legs[i % 3], t = R(); put(i, route(a, b, t), tints[a].map((c, k) => c + (tints[b][k] - c) * t) as P, 0.85, t);
      } else { const a = R() * TAU, r = 1.35 + R() * 0.5; put(i, [Math.cos(a) * r, (R() - 0.5) * 0.05, Math.sin(a) * r], spectrum(a / TAU), 0.35); }
    }
  } else {
    for (let i = 0; i < n; i++) { const k = i % 22, r = 0.12 + k * 0.125, a = R() * TAU; put(i, [Math.cos(a) * r, 0, Math.sin(a) * r], spectrum(k / 21), 0.75, 1 - k / 22); }
  }
  return o;
}
