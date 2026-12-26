// The tab icon draws itself: the two strokes of the "A" run down from the top, then the petal opens and glows softly.
// It redraws a 64 px canvas about 12 times a second and stops when the tab is hidden, when motion is reduced or when
// the visitor pressed "Pause animation". The shapes and colours are those of app/icon.svg, which stays in place for
// browsers and crawlers that ignore script-made icons.
const LEGS = [ // back to front
  { to: [51, 51], grad: [32, 12, 52, 52], stops: [[0.4, "#ff9a10"], [1, "#f9221f"]] },
  { to: [13, 51], grad: [32, 12, 12, 52], stops: [[0.45, "#5bc940"], [1, "#2f88ec"]] },
] as const;
const TOP = [32, 13], PETAL = "M32 54C23.400 47.100 23.400 38.820 32 31C40.600 38.820 40.600 47.100 32 54Z", PETAL_BASE = [32, 54];
const SIZE = 64, FPS = 12, CYCLE = 8;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

export function startFavicon() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.toDataURL("image/png").startsWith("data:image/png")) return () => {};
  // Reuse the icon links the page already has, so no browser can prefer an older one. Their own values are put back afterwards.
  const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]:not([rel~="apple-touch-icon"])')];
  if (!links.length) return () => {};
  const saved = links.map((l) => ({ l, href: l.getAttribute("href") ?? "", type: l.getAttribute("type"), sizes: l.getAttribute("sizes") }));
  const gradient = ([x0, y0, x1, y1]: readonly number[], stops: readonly (readonly [number, string])[]) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g;
  };
  const tile = gradient([0, 0, 0, 64], [[0, "#0b3a1d"], [1, "#04170c"]]);
  const legs = LEGS.map((l) => ({ to: l.to, paint: gradient(l.grad, l.stops) }));
  const petal = new Path2D(PETAL);
  const frame = (t: number) => {
    const s = t % CYCLE, out = 1 - ease((s - (CYCLE - 0.6)) / 0.6); // everything folds back just before the next round
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.fillStyle = tile; ctx.beginPath(); ctx.roundRect(0, 0, SIZE, SIZE, 15); ctx.fill();
    ctx.lineWidth = 10; ctx.lineCap = "round";
    legs.forEach(({ to, paint }) => {
      const k = ease(s / 0.9) * out;
      ctx.strokeStyle = paint; ctx.beginPath(); ctx.moveTo(TOP[0], TOP[1]);
      ctx.lineTo(TOP[0] + (to[0] - TOP[0]) * k, TOP[1] + (to[1] - TOP[1]) * k); ctx.stroke();
    });
    const open = ease((s - 0.6) / 0.8) * out;
    if (open < 0.02) return;
    const breath = 1 - 0.07 * (0.5 - 0.5 * Math.cos(Math.max(0, s - 1.4) * 2.1));
    ctx.save(); ctx.translate(PETAL_BASE[0], PETAL_BASE[1]); ctx.scale(open * breath, open * breath); ctx.translate(-PETAL_BASE[0], -PETAL_BASE[1]);
    ctx.fillStyle = "#feed2b"; ctx.fill(petal); ctx.restore();
  };
  const apply = () => { const u = canvas.toDataURL("image/png"); links.forEach((l) => { l.type = "image/png"; l.removeAttribute("sizes"); l.href = u; }); };
  let timer = 0, t0 = 0, on = false;
  const stopped = () => document.hidden || reduced.matches || document.documentElement.dataset.motion === "off";
  const settle = () => { // back to the plain static icon
    on = false; clearInterval(timer);
    saved.forEach(({ l, href, type, sizes }) => { l.setAttribute("href", href); type ? l.setAttribute("type", type) : l.removeAttribute("type"); sizes ? l.setAttribute("sizes", sizes) : l.removeAttribute("sizes"); });
  };
  const tick = () => {
    if (stopped()) { if (on) settle(); return; }
    if (!on) { on = true; t0 = performance.now(); }
    frame((performance.now() - t0) / 1000); apply();
  };
  const check = () => { clearInterval(timer); if (!stopped()) { tick(); timer = window.setInterval(tick, 1000 / FPS); } else if (on) settle(); };
  document.addEventListener("visibilitychange", check);
  reduced.addEventListener("change", check);
  const mo = new MutationObserver(check); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  check();
  return () => { document.removeEventListener("visibilitychange", check); reduced.removeEventListener("change", check); mo.disconnect(); settle(); };
}
