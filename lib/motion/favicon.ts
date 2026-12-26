// The tab icon draws itself: one ribbon in the logo's five colours runs through the petals of a lotus, holds with a slow
// breath, then runs out again. It redraws a 64 px canvas about 12 times a second and stops when the tab is hidden, when
// motion is reduced or when the visitor pressed "Pause animation". The shape and colours are those of app/icon.svg, which
// stays in place for browsers and crawlers that ignore script-made icons.
const LOTUS = "M32 54C6 54 2 34 6 25C20 25 32 38 32 54C18 38 20 18 32 8C44 18 46 38 32 54C32 38 44 25 58 25C62 34 58 54 32 54Z";
const COLOURS = [[0.05, "#2f88ec"], [0.28, "#5bc940"], [0.5, "#ffd21a"], [0.72, "#ff9a10"], [0.95, "#f9221f"]] as const;
const SIZE = 64, FPS = 12, CYCLE = 8, DRAW = 1.8, LEAVE = 0.9;
/** Eases in and out, from 0 to 1. */
const ease = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

export function startFavicon() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.toDataURL("image/png").startsWith("data:image/png")) return () => {};
  // Reuse the icon links the page already has, so no browser can prefer an older one. Their own values are put back afterwards.
  const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]:not([rel~="apple-touch-icon"])')];
  if (!links.length) return () => {};
  const saved = links.map((l) => ({ l, href: l.getAttribute("href") ?? "", type: l.getAttribute("type"), sizes: l.getAttribute("sizes") }));
  const paint = ctx.createLinearGradient(4, 0, 60, 0); COLOURS.forEach(([o, c]) => paint.addColorStop(o, c));
  const lotus = new Path2D(LOTUS);
  const outline = document.createElementNS("http://www.w3.org/2000/svg", "path"); outline.setAttribute("d", LOTUS);
  const length = outline.getTotalLength();
  const frame = (t: number) => {
    const s = t % CYCLE, held = Math.min(Math.max(0, s - DRAW), CYCLE - LEAVE - DRAW);
    const from = length * ease((s - (CYCLE - LEAVE)) / LEAVE) * 0.98, to = length * (0.02 + 0.98 * ease(s / DRAW)); // never quite empty
    const breath = 1 - 0.05 * (0.5 - 0.5 * Math.cos((held / (CYCLE - LEAVE - DRAW)) * Math.PI * 4));
    ctx.clearRect(0, 0, SIZE, SIZE); ctx.save();
    ctx.translate(32, 54); ctx.scale(breath, breath); ctx.translate(-32, -54);
    ctx.strokeStyle = paint; ctx.lineWidth = 7.5; ctx.lineCap = ctx.lineJoin = "round";
    ctx.setLineDash([to - from, length * 2]); ctx.lineDashOffset = -from; ctx.stroke(lotus); ctx.restore();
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
