// The tab icon blooms like the lotus on Home. It redraws a 64 px canvas about 8 times a second and
// stops when the tab is hidden, when motion is reduced or when the visitor pressed "Pause animation".
// The static icon files stay in place for browsers and crawlers that ignore script-made icons.
const PETALS = [
  { d: "M332.0 322.0C225.9 260.8 267.2 147.7 332.0 90.5C376.2 127.0 453.1 247.3 332.0 322.0Z", g: [332, 299, 332, 90], c: ["#feed2b", "#fdf032"], at: 0.0 },
  { d: "M321.5 317.5C198.7 349.3 141.9 192.9 152.3 149.5C251.2 149.2 350.2 230.9 321.5 317.5Z", g: [323, 317, 152, 150], c: ["#5bc940", "#6ad050"], at: 0.12 },
  { d: "M342.5 317.0C312.0 223.5 429.8 151.1 515.3 151.0C515.9 230.1 441.1 349.1 342.5 317.0Z", g: [341, 317, 515, 151], c: ["#ff9a10", "#fea92a"], at: 0.12 },
  { d: "M307.0 326.0C245.4 387.8 124.0 357.6 80.0 271.5C154.2 227.2 276.0 249.7 307.0 326.0Z", g: [307, 325, 80, 271], c: ["#1257d8", "#2f88ec"], at: 0.26 },
  { d: "M356.7 326.0C388.0 246.0 509.2 236.6 585.3 274.0C549.6 332.2 442.5 402.5 356.7 326.0Z", g: [357, 325, 585, 274], c: ["#e2000b", "#f9221f"], at: 0.26 },
];
const PIVOT = [332, 322], VIEW = [74, 30, 517], SIZE = 64, FPS = 8, CYCLE = 6.4;
const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export function startFavicon() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.toDataURL("image/png").startsWith("data:image/png")) return () => {};
  const paths = PETALS.map((p) => ({ ...p, path: new Path2D(p.d) }));
  // Reuse the icon links the page already has, so no browser can prefer an older one. Their own values are put back afterwards.
  const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]:not([rel~="apple-touch-icon"])')];
  if (!links.length) return () => {};
  const saved = links.map((l) => ({ l, href: l.getAttribute("href") ?? "", type: l.getAttribute("type"), sizes: l.getAttribute("sizes") }));
  const grads = paths.map((p) => { const g = ctx.createLinearGradient(p.g[0], p.g[1], p.g[2], p.g[3]); g.addColorStop(0, p.c[0]); g.addColorStop(1, p.c[1]); return g; });
  const frame = (t: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, SIZE, SIZE);
    const k = SIZE / VIEW[2]; ctx.scale(k, k); ctx.translate(-VIEW[0], -VIEW[1]);
    const c = (t % CYCLE) / CYCLE;
    paths.forEach((p, i) => {
      const open = ease((c - p.at * 0.5) / 0.3);             // bloom
      const close = c > 0.82 ? ease((c - 0.82) / 0.18) : 0;   // fold back before the next bloom
      const breath = 1 + 0.035 * Math.sin(t * 2.2 + i);
      const s = (0.12 + 0.88 * open * (1 - 0.55 * close)) * breath, a = (1 - open) * 0.5 * (i % 2 ? 1 : -1) + close * 0.2 * (i % 2 ? 1 : -1);
      ctx.save(); ctx.translate(PIVOT[0], PIVOT[1]); ctx.rotate(a); ctx.scale(s, s); ctx.translate(-PIVOT[0], -PIVOT[1]);
      ctx.fillStyle = grads[i]; ctx.fill(p.path); ctx.restore();
    });
  };
  const apply = () => { const u = canvas.toDataURL("image/png"); links.forEach((l) => { l.type = "image/png"; l.removeAttribute("sizes"); l.href = u; }); };
  let timer = 0, t0 = 0, on = false;
  const stopped = () => document.hidden || reduced.matches || document.documentElement.dataset.motion === "off";
  const settle = () => { // back to the plain static logo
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
