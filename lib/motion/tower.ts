// Night light show on the Merdeka 118 tower (2D canvas). Used for <canvas data-tower="lights">.
import { BASE, FACES, LINES, MID, SPIRE, TOP, band } from "@/lib/tower";

const ALAM: [number, number, number][] = [[47, 123, 240], [91, 201, 64], [253, 236, 50], [255, 159, 26], [249, 42, 34]];
const mix = (a: number[], b: number[], t: number) => a.map((c, i) => c + (b[i] - c) * t);
const wheel = (t: number) => { const x = (((t % 1) + 1) % 1) * 5, i = Math.floor(x); return mix(ALAM[i], ALAM[(i + 1) % 5], x - i); };
const css = (c: number[], a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
/** Repeatable random numbers, so the lit windows stay put between redraws. */
const random = (s: number) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1) >>> 0) / 4294967296;

type Seg = { x1: number; y1: number; x2: number; y2: number; y: number; line: number };
const SEGS: Seg[] = LINES.flatMap((l, line) => l.slice(1).flatMap((b, i) => {
  const a = l[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
  return Array.from({ length: n }, (_, k) => {
    const p = k / n, q = (k + 1) / n, y1 = a[1] + (b[1] - a[1]) * p, y2 = a[1] + (b[1] - a[1]) * q;
    return { x1: a[0] + (b[0] - a[0]) * p, y1, x2: a[0] + (b[0] - a[0]) * q, y2, y: (y1 + y2) / 2, line };
  });
}));

export class Tower {
  visible = false;
  private g: CanvasRenderingContext2D;
  private still = document.createElement("canvas");
  private windows: { x: number; y: number; w: number; on: number }[] = [];
  private sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
  private s = 1; private ox = 0; private oy = 0; private t = 0; private wait = 0; private beat = -1; private extra = -9;
  constructor(readonly el: HTMLCanvasElement) {
    this.g = el.getContext("2d")!;
    const r = random(118);
    // Office lights, in rows that follow each face's slope.
    for (let y = 80; y < 300; y += 3.1) for (let x = 101; x < 156; x += 1.9) {
      const lit = y > 128 && y < 214 ? 0.62 : 0.2; if (r() < lit) this.windows.push({ x, y, w: 0.9 + r() * 0.9, on: r() });
    }
    this.resize();
  }
  private path(g: CanvasRenderingContext2D, p: readonly (readonly number[])[]) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
  private frame(g: CanvasRenderingContext2D) { g.setTransform(this.s, 0, 0, this.s, this.ox, this.oy); }

  resize() {
    const r = this.el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
    const W = Math.round(r.width * d), H = Math.round(r.height * d); if (this.el.width === W && this.el.height === H && this.t) return;
    this.el.width = this.still.width = W; this.el.height = this.still.height = H;
    this.s = H / (BASE - TOP + 20); this.ox = W / 2 - MID * this.s; this.oy = -(TOP - 14) * this.s;
    const g = this.still.getContext("2d")!; g.clearRect(0, 0, W, H); this.frame(g);
    FACES.forEach((f, i) => { this.path(g, f); g.fillStyle = i ? "#0a2a1c" : "#071f13"; g.fill(); });
    this.path(g, SPIRE); g.fillStyle = "#3a2a10"; g.fill();
  }

  /** Sends an extra wave of light up the tower. */
  cheer() { this.extra = this.t; }

  draw(dt: number, paused: boolean) {
    this.wait += dt; if (!paused && this.t && this.wait < 1 / 40) return;
    const step = paused ? 0 : this.wait; this.wait = 0; this.t += step || (this.t ? 0 : 0.001);
    const g = this.g, t = this.t, { width: W, height: H } = this.el;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H); g.drawImage(this.still, 0, 0); this.frame(g);
    // Opening: the lights climb from the street to the spire.
    const front = paused ? TOP - 40 : BASE + 12 - ease(t / 3.4) * (BASE - TOP + 60);
    const wave = (off: number, speed: number) => BASE + 20 - (((t * speed + off) % 1) + 1) % 1 * (BASE - TOP + 70);
    const w1 = paused ? -99 : wave(0, 0.24), ex = paused ? -99 : BASE + 10 - (t - this.extra) * 190;
    // The show: city colours, then the bands travel upwards, then the ALAM petals sweep through.
    const act = paused ? 0 : (t - 5) % 27, travel = t < 5 ? 0 : ease((act - 8) / 1.5) * (1 - ease((act - 15.5) / 1.5)), petals = t < 5 ? 0 : ease((act - 17) / 1.5) * (1 - ease((act - 24.5) / 1.5));

    this.path(g, [...FACES[0].slice(0, 2), ...FACES[1].slice(1, 7), ...FACES[0].slice(6)]); g.save(); g.clip();
    for (const w of this.windows) {
      if (w.y < front) continue;
      const a = 0.28 + 0.4 * Math.max(0, Math.sin(t * (0.25 + w.on * 0.5) + w.on * 40)) + 0.7 * Math.exp(-(((w.y - w1) / 7) ** 2));
      g.fillStyle = `rgba(255,232,178,${Math.min(1, a).toFixed(2)})`; g.fillRect(w.x, w.y, w.w, 0.75);
    }
    g.restore();

    g.globalCompositeOperation = "lighter"; g.lineCap = "round";
    const lit: [Seg, number[], number][] = [];
    for (const s of SEGS) {
      const on = ease((s.y - front) / 14 + 0.5); if (!on) continue;
      let c: number[] = band(s.y);
      if (travel) { const y = 62 + ((((s.y - 62 + (act - 8) * 46) % 248) + 248) % 248); c = mix(c, band(y), travel); }
      if (petals) c = mix(c, wheel(s.y / 190 + t * 0.22 + (s.x1 - MID) / 160), petals);
      const own = paused ? 0 : Math.exp(-(((s.y - wave(s.line * 0.37, 0.16 + (s.line % 5) * 0.02)) / 5) ** 2));
      const hot = Math.exp(-(((s.y - w1) / 11) ** 2)) + 1.4 * Math.exp(-(((s.y - ex) / 9) ** 2)) + own * 0.8 + (paused ? 0 : 1.6 * Math.exp(-(((s.y - front) / 7) ** 2)));
      lit.push([s, mix(c, [255, 255, 255], Math.min(0.75, hot * 0.5)), on * (0.72 + 0.1 * Math.sin(t * 2.1 + s.line) + hot * 0.5)]);
    }
    for (const [w, a] of [[8, 0.045], [3.4, 0.14], [1.25, 0.95]] as const) {
      g.lineWidth = w;
      for (const [s, c, k] of lit) { g.strokeStyle = css(c, Math.min(1, a * k)); g.beginPath(); g.moveTo(s.x1, s.y1); g.lineTo(s.x2, s.y2); g.stroke(); }
    }

    // Spire: golden lattice with a beacon at the tip.
    if (front < 62) {
      g.lineWidth = 0.8;
      for (let i = 0; i < 16; i++) {
        const y = 62 - i * 2.4, q = (62 - y) / 39, l = 108.8 + 2.4 * q, r = 114.6 - 2.6 * q;
        g.strokeStyle = `rgba(255,190,70,${(0.55 + 0.45 * Math.sin(i * 1.7 - t * 5)).toFixed(2)})`;
        g.beginPath(); g.moveTo(i % 2 ? l : r, y); g.lineTo(i % 2 ? r : l, y - 2.4); g.stroke();
      }
      for (const [r, a] of [[16, 0.2], [5, 0.6]]) {
        const b = paused ? 0.8 : 0.45 + 0.55 * Math.sin(t * 2.6) ** 2, gl = g.createRadialGradient(111.6, TOP, 0, 111.6, TOP, r);
        gl.addColorStop(0, `rgba(255,236,190,${(a * b).toFixed(2)})`); gl.addColorStop(1, "rgba(255,190,80,0)"); g.fillStyle = gl; g.fillRect(111.6 - r, TOP - r, r * 2, r * 2);
      }
      // Each time a wave reaches the tip it lets go of petal-coloured sparks.
      const n = Math.floor(t * 0.24), burst = !paused && ((w1 < TOP && n !== this.beat) || (this.extra > 0 && ex < TOP));
      if (burst) { if (w1 < TOP) this.beat = n; if (ex < TOP) this.extra = -9; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, v = 4 + Math.random() * 13; this.sparks.push({ x: 111.6, y: TOP, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, life: 1 }); } }
    }
    this.sparks = this.sparks.filter((p) => (p.life -= step * 0.55) > 0);
    this.sparks.forEach((p, i) => { p.x += p.vx * step; p.y += p.vy * step; p.vy += 9 * step; p.vx *= 1 - step; g.fillStyle = css(ALAM[i % 5], p.life); g.beginPath(); g.arc(p.x, p.y, 0.75 * p.life + 0.2, 0, 7); g.fill(); });
  }
}
