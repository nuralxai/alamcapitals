// The global presence tour. While its section is pinned, scrolling turns the globe from office to office:
// all three first, then each one brought to the same point on screen, where its name is waiting.
//
// Markup it reads:
//   <section data-tour>        gets data-live while the tour can run, and data-at: 0 all, 1 to 3 an office, "" in flight
//     <… data-hub>             one marker per office, in the order of HUBS, kept on its place on the globe
//     <… data-comet>           the light that travels from one office to the next
import { HUBS, route, sph } from "./shapes";

type P = [number, number, number];
type View = { x: number; y: number; unit: number; rot: [number, number]; w: number; h: number };
const RAD = Math.PI / 180;
/** What the globe turns to at each stop. The first shows all three offices. */
const STOPS: [number, number][] = [[24, 56], ...HUBS.map(([la, lo]): [number, number] => [la, lo])];
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/** Where a model point lands, in model units from the globe's centre. Matches the vertex shader. */
export function project([x, y, z]: P, [rx, ry]: [number, number]): P {
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry);
  const X = c * x + d * z, Z = c * z - d * x, Y = a * y - b * Z, D = b * y + a * Z, k = 4.2 / (4.2 - D);
  return [X * k, Y * k, D];
}

export const tour = {
  el: null as HTMLElement | null, live: false, pinned: false,
  /** Position along the route, 0 to 3. */
  q: 0,

  /** Too little height for the pinned view (a phone on its side) gets the plain list, as does paused motion. */
  read(paused: boolean) {
    const el = this.el; if (!el) return;
    this.live = !paused && innerHeight >= 500; el.toggleAttribute("data-live", this.live);
    if (!this.live) { this.q = 0; this.pinned = false; delete el.dataset.at; return; }
    const r = el.getBoundingClientRect(), h = innerHeight, run = Math.max(1, r.height - h), x = Math.min(1, Math.max(0, -r.top / run)) * 3.4 - 0.1;
    const i = Math.min(2, Math.max(0, Math.floor(x)));
    this.q = i + ease((x - i - 0.22) / 0.56);
    this.pinned = r.top < h * 0.12 && r.bottom > h * 0.88;
    const at = Math.round(this.q); el.dataset.at = Math.abs(this.q - at) < 0.3 ? String(at) : "";
  },
  /** Latitude and longitude the globe is turned to. */
  focus(): [number, number] {
    const i = Math.min(2, Math.floor(this.q)), f = this.q - i, a = STOPS[i], b = STOPS[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  },
  /** Where the focus sits on screen, and the globe's size. The offices' point is repeated in globals.css (--px, --py). */
  at(w: number, h: number, wide: boolean): [number, number, number] {
    const near = Math.min(1, this.q), away = this.q > 1 ? Math.sin((this.q % 1) * Math.PI) * 0.16 : 0, mix = (a: number, b: number) => a + (b - a) * near;
    return wide
      ? [mix(0.69, 0.66), mix(0.5, 0.46), mix(Math.min(w * 0.25, h * 0.38), Math.min(w * 0.36, h * 0.62)) * (1 - away)]
      : [0.5, mix(0.35, 0.3), mix(Math.min(w * 0.42, h * 0.22), Math.min(w * 0.64, h * 0.32)) * (1 - away)];
  },
  rot(t: number): [number, number] {
    const [la, lo] = this.focus(); return [la * RAD * 0.8, -lo * RAD + Math.sin(t * 0.3) * 0.09];
  },
  /** Keeps the markers and the travelling light on the globe. */
  place(v: View, ready: boolean) {
    const el = this.el; if (!el) return;
    const show = ready && (this.pinned || !this.live), at = Math.round(this.q);
    const put = (e: HTMLElement, p: P, alpha: number) => {
      const [x, y, z] = project(p, v.rot); e.classList.toggle("flip", (1 - v.x) * v.w - x * v.unit < 150); // the label stays on screen
      const a = show ? alpha * Math.min(1, Math.max(0, (z - 0.12) / 0.2)) : 0;
      e.style.opacity = a.toFixed(3); if (a) e.style.transform = `translate(${(v.x * v.w + x * v.unit).toFixed(1)}px,${(v.y * v.h - y * v.unit).toFixed(1)}px)`;
    };
    el.querySelectorAll<HTMLElement>("[data-hub]").forEach((e, i) => { put(e, sph(HUBS[i][0], HUBS[i][1], 1.01), 1); e.classList.toggle("on", at === i + 1); });
    const leg = Math.floor(this.q), f = this.q - leg, comet = el.querySelector<HTMLElement>("[data-comet]");
    if (comet) put(comet, leg === 1 || leg === 2 ? route(leg - 1, leg, f) : sph(0, 0), leg === 1 || leg === 2 ? Math.min(1, Math.sin(f * Math.PI) * 3) : 0);
  },
};
