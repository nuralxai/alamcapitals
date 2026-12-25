// Merdeka 118 through a day (2D canvas): the sun crosses behind the tower, its glass catches the light,
// then the city and the tower light up for the night. Used for <canvas data-tower="day">.
import { BASE, DAY_FACETS, LINES, SPIRE, TOP } from "@/lib/tower";

type C = [number, number, number];
const DAY = 44, STILL = 0.55; // seconds for a whole day; the moment shown when motion is off (sunset)
const PETALS: C[] = [[47, 123, 240], [91, 201, 64], [253, 236, 50], [255, 159, 26], [249, 42, 34]];
/** Sky by time of day: top, middle, horizon. */
const SKY: [number, C, C, C][] = [
  [0, [24, 38, 84], [150, 98, 128], [255, 176, 120]], [0.1, [50, 112, 190], [140, 186, 226], [255, 222, 170]],
  [0.25, [24, 104, 188], [92, 170, 226], [206, 236, 240]], [0.42, [30, 98, 174], [120, 176, 214], [252, 222, 172]],
  [0.52, [44, 52, 120], [226, 110, 92], [255, 176, 64]], [0.6, [20, 28, 78], [108, 56, 110], [240, 110, 70]],
  [0.68, [3, 14, 28], [6, 32, 40], [16, 74, 62]], [0.93, [3, 14, 28], [6, 32, 40], [16, 74, 62]], [1, [24, 38, 84], [150, 98, 128], [255, 176, 120]],
];
const mix = (a: C, b: C, t: number) => a.map((c, i) => c + (b[i] - c) * t) as C;
const css = (c: C, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const ease = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const random = (s: number) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1) >>> 0) / 4294967296;
const layer = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

const MIDDLE = 126;
/** Each glass triangle with its centre and the way it faces (-1 left, 1 right). */
const GLASS = DAY_FACETS.map((f, i) => {
  const cx = (f[0][0] + f[1][0] + f[2][0]) / 3, cy = (f[0][1] + f[1][1] + f[2][1]) / 3;
  return { f, cy, face: (cx - MIDDLE) / 26 + (i % 2 ? 0.3 : -0.3) };
});

export class Horizon {
  visible = false;
  private g: CanvasRenderingContext2D;
  private view = layer(1, 1);
  private far = [layer(1, 1), layer(1, 1)]; private near = [layer(1, 1), layer(1, 1)];
  private clouds: HTMLCanvasElement[];
  private floors: { x: number; y: number; w: number; on: number }[] = [];
  private stars: number[][] = [];
  private s = 1; private ox = 0; private oy = 0; private ground = 0;
  private t = 0; private wait = 0; private flash = -9; private mx = 0; private px = 0;

  constructor(readonly el: HTMLCanvasElement) {
    this.g = el.getContext("2d")!;
    const r = random(818);
    for (let y = 72; y < 306; y += 3.4) for (let x = 100; x < 158; x += 2.1) if (r() < 0.42) this.floors.push({ x, y, w: 1 + r() * 0.8, on: r() });
    this.stars = Array.from({ length: 130 }, () => [r(), r() * 0.62, 0.5 + r() * 1.1, r() * 6]);
    this.clouds = ([[255, 255, 255], [255, 170, 120], [30, 62, 66]] as C[]).map((c) => {
      const s = layer(420, 150), k = s.getContext("2d")!, q = random(31);
      for (let i = 0; i < 46; i++) {
        const x = 50 + q() * 320, d = 1 - Math.abs(x - 210) / 200, R = 16 + q() * 40 * d, y = 108 - q() * 52 * d, gr = k.createRadialGradient(x, y, 0, x, y, R);
        gr.addColorStop(0, css(c, 0.34)); gr.addColorStop(1, css(c, 0)); k.fillStyle = gr; k.fillRect(x - R, y - R, R * 2, R * 2);
      }
      return s;
    });
    el.closest("section")?.addEventListener("pointermove", (e) => { this.mx = e.clientX / innerWidth - 0.5; }, { passive: true });
    this.resize();
  }
  cheer() { this.flash = this.t; }

  resize() {
    const r = this.el.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1, Math.sqrt(1.7e6 / (r.width * r.height))), W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (this.el.width === W && this.el.height === H && this.t) return;
    this.el.width = W; this.el.height = H; this.view = layer(W, H);
    const wide = W > H * 1.15, top = H * (wide ? 0.13 : 0.06);
    this.ground = Math.round(H * (wide ? 0.87 : 0.85));
    this.s = (this.ground - top) / (BASE - TOP); this.ox = W * (wide ? 0.73 : 0.5) - MIDDLE * this.s; this.oy = this.ground - BASE * this.s;
    // The city, once by day and once with its windows lit.
    const h = H * 0.5, u = H / 100, cx = this.ox + MIDDLE * this.s;
    const city = (seed: number, tall: number, shades: C[], lights: number, marks: boolean) => shades.map((c, night) => {
      const s = layer(W * 1.06, h), k = s.getContext("2d")!, q = random(seed), l = random(seed + 7); let tone = css(c); k.fillStyle = tone;
      const lamps = (x: number, y: number, w: number) => { for (let b = y + u; b < h - u; b += u * 1.15) for (let a = x + u * 0.5; a < x + w - u * 0.7; a += u * 0.95) { const v = l(); if (night ? v < lights : v < 0.7) { k.fillStyle = night ? `rgba(255,${200 + v * 200 | 0},140,${(0.35 + (v / lights) * 0.55).toFixed(2)})` : "rgba(235,250,245,.13)"; k.fillRect(a, b, u * 0.36, u * 0.42); } } k.fillStyle = tone; };
      for (let x = -u * 2; x < s.width; ) {
        const w = u * (2.6 + q() * 4.6), gap = Math.abs(x + w / 2 - cx) < u * 13 ? 0.45 : 1, y = h - u * tall * (0.3 + q() * 0.7) * gap;
        tone = css(mix(c, night ? [0, 14, 16] : [190, 214, 206], q() * 0.22)); k.fillStyle = tone;
        k.fillRect(x, y, w + 0.5, h); if (q() < 0.25) k.fillRect(x + w * 0.45, y - u * 2.4, u * 0.18, u * 2.6);
        lamps(x, y, w); x += w - q() * u * 0.5;
      }
      k.fillStyle = css(c);
      if (marks) {
        // The twin towers with their bridge, and the KL Tower.
        const x = cx - Math.min(W * 0.4, u * 46), step = (a: number) => { [[2.5, 0, 22], [2.1, 22, 29], [1.5, 29, 34], [0.8, 34, 37], [0.16, 37, 43]].forEach(([w, lo, hi]) => k.fillRect(a - u * w, h - u * hi, u * w * 2, u * (hi - lo) + 1)); if (night) for (let y = 3; y < 34; y += 1.1) { k.fillStyle = `rgba(226,240,255,${(0.35 + 0.35 * Math.sin(y)).toFixed(2)})`; const w = y < 22 ? 2.3 : y < 29 ? 1.9 : 1.3; k.fillRect(a - u * w, h - u * y, u * w * 2, u * 0.3); } k.fillStyle = css(c); };
        step(x); step(x + u * 8); k.fillRect(x, h - u * 17, u * 8, u * 0.8);
        const z = cx + Math.min(W * 0.21, u * 30); k.beginPath(); k.moveTo(z - u * 0.9, h); k.lineTo(z - u * 0.5, h - u * 27); k.lineTo(z + u * 0.5, h - u * 27); k.lineTo(z + u * 0.9, h); k.fill();
        k.beginPath(); k.ellipse(z, h - u * 28.4, u * 2.6, u * 1.9, 0, 0, 7); k.fill(); k.fillRect(z - u * 0.16, h - u * 39, u * 0.32, u * 10);
        if (night) { k.fillStyle = "rgba(255,120,200,.75)"; k.fillRect(z - u * 2.4, h - u * 28.6, u * 4.8, u * 0.5); }
      }
      return s;
    });
    this.far = city(57, 21, [[92, 128, 150], [10, 38, 44]], 0.16, true);
    this.near = city(23, 10, [[34, 74, 68], [4, 22, 18]], 0.24, false);
  }

  draw(dt: number, paused: boolean) {
    this.wait += dt; if (!paused && this.t && this.wait < 1 / 32) return;
    if (!paused) this.t += Math.min(0.1, this.wait) || 0.001; this.wait = 0;
    const t = this.t, p = t ? (t / DAY) % 1 : STILL, { width: W, height: H } = this.el, G = this.ground, g = this.view.getContext("2d")!, u = H / 100;
    this.px += (this.mx - this.px) * 0.06;
    let i = 1; while (i < SKY.length - 1 && p > SKY[i][0]) i++;
    const A = SKY[i - 1], B = SKY[i], k = (p - A[0]) / (B[0] - A[0]), top = mix(A[1], B[1], k), mid = mix(A[2], B[2], k), low = mix(A[3], B[3], k);
    const night = ease((p - 0.56) / 0.11) * (1 - ease((p - 0.93) / 0.07)), warm = Math.max(1 - ease(p / 0.12), ease((p - 0.38) / 0.12) * (1 - ease((p - 0.6) / 0.07)), ease((p - 0.94) / 0.06));

    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    const sky = g.createLinearGradient(0, 0, 0, G); sky.addColorStop(0, css(top)); sky.addColorStop(0.62, css(mid)); sky.addColorStop(1, css(low)); g.fillStyle = sky; g.fillRect(0, 0, W, G);
    if (night > 0.02) for (const [x, y, r, q] of this.stars) { g.globalAlpha = night * (0.45 + 0.4 * Math.sin(t * 1.3 + q)); g.fillStyle = "#eaf4ff"; g.fillRect(x * W, y * G, r * u * 0.16, r * u * 0.16); }
    g.globalAlpha = 1; g.globalCompositeOperation = "lighter";
    const glow = (x: number, y: number, r: number, c: C, a: number) => { const e = g.createRadialGradient(x, y, 0, x, y, r); e.addColorStop(0, css(c, a)); e.addColorStop(0.35, css(c, a * 0.32)); e.addColorStop(1, css(c, 0)); g.fillStyle = e; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const arc = (p + 0.03) / 0.62, sx = W * (0.04 + arc * 0.94), sy = G + u * 4 - Math.sin(arc * Math.PI) * G * 0.8;
    if (arc < 1.05) {
      const c = mix([255, 246, 214], [255, 150, 70], warm); glow(sx, sy, u * 58, c, 0.5); glow(sx, sy, u * 15, c, 0.9);
      for (let j = 0; j < 9; j++) { // rays
        const a = (j / 9) * Math.PI * 2 + t * 0.03, L = u * (50 + 14 * Math.sin(t * 0.5 + j * 2)), w = 0.05; const e = g.createRadialGradient(sx, sy, u * 4, sx, sy, L); e.addColorStop(0, css(c, 0.13)); e.addColorStop(1, css(c, 0)); g.fillStyle = e;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - w) * L, sy + Math.sin(a - w) * L); g.lineTo(sx + Math.cos(a + w) * L, sy + Math.sin(a + w) * L); g.fill();
      }
      g.fillStyle = css(mix(c, [255, 255, 255], 0.6)); g.beginPath(); g.arc(sx, sy, u * 3, 0, 7); g.fill();
    }
    if (night > 0.02) { // moon
      const m = (p - 0.6) / 0.4, x = W * (0.3 + m * 0.36), y = G * (0.62 - Math.sin(m * Math.PI) * 0.42); glow(x, y, u * 16, [170, 220, 210], 0.3 * night); g.globalCompositeOperation = "source-over"; g.fillStyle = css([240, 248, 236], night); g.beginPath(); g.arc(x, y, u * 2, 0, 7); g.fill();
    }
    g.globalCompositeOperation = "source-over";
    const cloud = (n: number, y: number, size: number, speed: number, a: number) => {
      const w = u * size * 2.8, x = (((n * 0.37 + t * speed) % 1) + 1) % 1 * (W + w * 2) - w - this.px * size * u * 0.3;
      [(1 - night) * (1 - warm * 0.85), warm * (1 - night), night].forEach((v, q) => { if (v > 0.02) { g.globalAlpha = v * a; g.drawImage(this.clouds[q], x, G * y, w, u * size); } });
    };
    cloud(1, 0.12, 20, 0.006, 0.8); cloud(2, 0.3, 15, 0.008, 0.9); cloud(3.4, 0.04, 26, 0.0045, 0.7); cloud(5.1, 0.42, 13, 0.01, 0.8);
    const dusk = Math.max(night, warm * 0.5), lay = (l: HTMLCanvasElement[], shift: number) => { const x = -W * 0.03 - this.px * shift * u; g.globalAlpha = 1; g.drawImage(l[0], x, G - l[0].height); if (dusk > 0.01) { g.globalAlpha = dusk; g.drawImage(l[1], x, G - l[1].height); } };
    lay(this.far, 2);
    // Warm or cool haze settles the far city into the sky.
    g.globalAlpha = 1; const haze = g.createLinearGradient(0, G - u * 34, 0, G); haze.addColorStop(0, css(low, 0)); haze.addColorStop(1, css(low, 0.62 - night * 0.3)); g.fillStyle = haze; g.fillRect(0, G - u * 34, W, u * 34);

    if (night > 0.02) { // petal-coloured beams from the crown
      g.globalCompositeOperation = "lighter"; const bx = this.ox + 114 * this.s, by = this.oy + 60 * this.s, L = H * 1.1;
      PETALS.forEach((c, j) => {
        const a = -Math.PI / 2 + (j - 2) * 0.36 + Math.sin(t * 0.35 + j * 1.3) * 0.2, e = g.createRadialGradient(bx, by, 0, bx, by, L); e.addColorStop(0, css(c, 0.5 * night)); e.addColorStop(1, css(c, 0)); g.fillStyle = e;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - 0.035) * L, by + Math.sin(a - 0.035) * L); g.lineTo(bx + Math.cos(a + 0.035) * L, by + Math.sin(a + 0.035) * L); g.fill();
      });
      g.globalCompositeOperation = "source-over";
    }

    /* the tower */
    const path = (f: readonly (readonly number[])[]) => { g.beginPath(); f.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    g.setTransform(this.s, 0, 0, this.s, this.ox - this.px * u * 3, this.oy); g.lineJoin = "round";
    const sun = Math.max(-1.6, Math.min(1.6, (sx - (this.ox + MIDDLE * this.s)) / (W * 0.3))), sweep = BASE + 20 - (t - this.flash) * 210;
    for (const { f, cy, face } of GLASS) {
      const up = (BASE - cy) / 250, sheen = Math.exp(-(((face - sun) * 2.2) ** 2)) * (1 - night), drift = 0.5 + 0.5 * Math.sin(t * 0.22 + cy * 0.03 + face * 3);
      let c = mix(mix(low, top, Math.min(1, up * 0.8 + 0.12)), [10, 40, 52], 0.42 - face * 0.12); c = mix(c, [255, 255, 255], 0.1 * drift * (1 - night)); c = mix(c, warm > 0.3 ? [255, 206, 130] : [246, 255, 255], sheen * 0.8);
      c = mix(c, [5, 28, 30], night * (0.72 + face * 0.1)); c = mix(c, [255, 255, 255], 0.8 * Math.exp(-(((cy - sweep) / 22) ** 2)));
      path(f); g.fillStyle = g.strokeStyle = css(c); g.lineWidth = 0.35; g.fill(); g.stroke();
    }
    g.save(); g.beginPath(); for (const { f } of GLASS) f.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip();
    g.strokeStyle = css([4, 28, 34], 0.16); g.lineWidth = 0.4; g.beginPath(); for (let y = 66; y < BASE; y += 2.6) { g.moveTo(98, y); g.lineTo(160, y); } g.stroke();
    const rise = BASE + 10 - night * (BASE - TOP + 60);
    if (night > 0.01) for (const w of this.floors) { if (w.y < rise) continue; g.fillStyle = `rgba(255,226,160,${(night * (0.4 + 0.45 * Math.max(0, Math.sin(t * (0.3 + w.on * 0.4) + w.on * 50)))).toFixed(2)})`; g.fillRect(w.x, w.y, w.w, 1.1); }
    g.restore();
    path(SPIRE); g.fillStyle = css(mix(mix([214, 226, 230], [255, 206, 130], warm), [255, 236, 190], night)); g.fill();
    // Edges: fine metal by day, white-gold light climbing at nightfall.
    g.lineCap = "round"; const edges = (y0: number) => { g.beginPath(); for (const l of LINES) for (let n = 1; n < l.length; n++) if (Math.max(l[n - 1][1], l[n][1]) > y0) { g.moveTo(l[n - 1][0], l[n - 1][1]); g.lineTo(l[n][0], l[n][1]); } g.stroke(); };
    g.lineWidth = 0.55; g.strokeStyle = css(mix([255, 255, 255], [255, 226, 170], warm), 0.6 * (1 - night)); edges(0);
    if (night > 0.02) { g.globalCompositeOperation = "lighter"; for (const [w, a] of [[6, 0.07], [2.6, 0.16], [0.9, 0.95]]) { g.lineWidth = w; g.strokeStyle = css([255, 232, 176], a * night); edges(rise); } g.globalCompositeOperation = "source-over"; }

    g.setTransform(1, 0, 0, 1, 0, 0);
    if (night > 0.02) { g.globalCompositeOperation = "lighter"; glow(this.ox + 111.6 * this.s, this.oy + TOP * this.s, u * 7, [255, 236, 190], night * (0.45 + 0.4 * Math.sin(t * 2.4) ** 2)); g.globalCompositeOperation = "source-over"; }
    lay(this.near, 5); g.globalAlpha = 1;
    if (night < 0.6) { // birds
      g.strokeStyle = css([10, 40, 44], 0.7 * (1 - night)); g.lineWidth = u * 0.16; g.beginPath();
      for (let n = 0; n < 9; n++) { const x = ((t * 0.018 + 0.1) % 1.2) * W + (n % 5) * u * 3 * (n % 2 ? 1 : -1), y = G * 0.34 + Math.abs(n - 4) * u * 1.3 + Math.sin(t + n) * u, f = Math.sin(t * 7 + n * 1.9) * u * 0.6; g.moveTo(x - u, y - f); g.quadraticCurveTo(x - u * 0.4, y - f * 0.2 - u * 0.2, x, y); g.quadraticCurveTo(x + u * 0.4, y - f * 0.2 - u * 0.2, x + u, y - f); }
      g.stroke();
    }
    if (night > 0.02) for (let n = 0; n < 34; n++) { // traffic
      const back = n % 2, v = (0.03 + (n % 5) * 0.008) * (back ? -1 : 1), x = ((((n * 0.137 + t * v) % 1) + 1) % 1) * W; g.fillStyle = css(back ? [255, 70, 50] : [255, 244, 214], 0.85 * night); g.fillRect(x, G - u * (back ? 0.9 : 0.45), u * 2.2, u * 0.22);
    }

    /* onto the page, with the scene mirrored in the water */
    const o = this.g, deep = H - G, rows = 30, tall = deep / rows; o.globalAlpha = 1; o.drawImage(this.view, 0, 0, W, G, 0, 0, W, G);
    for (let n = 0; n < rows; n++) { const f = n / rows, x = Math.sin(n * 1.7 + t * 1.6) * u * (0.12 + f * 0.75); o.drawImage(this.view, 0, Math.max(0, G - (n + 1) * tall * 3.2), W, tall * 3.2, x - u, G + n * tall, W + u * 2, tall + 1); }
    const dark = o.createLinearGradient(0, G, 0, H); dark.addColorStop(0, "rgba(4,34,34,.28)"); dark.addColorStop(1, "rgba(4,23,12,.94)"); o.fillStyle = dark; o.fillRect(0, G, W, deep);
  }
}
