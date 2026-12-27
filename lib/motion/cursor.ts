// The light that follows the ALAM logo pointer: a short trail in the logo's colours and a soft glow over links.
// The logo itself is a native CSS cursor (end of globals.css), so it never lags and can't block a click.
// Only small transformed layers move here. The loop stops as soon as the pointer rests, and there is no light
// on touch, with reduced motion, after "Pause animation" or over a text field.
const COLOURS = ["#feed2b", "#ff9f1a", "#f9221f", "#5bc940", "#2f88ec"];
const COUNT = 15, SIZE = 26, DROP = 13; // DROP: from the pointing tip down to the middle of the flower
const HOT = "a[href],button,summary,label,.prism li", TEXT = "input,textarea,select,[contenteditable]";

export function startCursor() {
  const fine = matchMedia("(hover:hover) and (pointer:fine) and (forced-colors:none)"), reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const stop = new AbortController(), on = { signal: stop.signal, passive: true };
  const box = document.createElement("div"); box.className = "cursor-light"; box.setAttribute("aria-hidden", "true");
  const add = (cls: string) => { const e = document.createElement("i"); e.className = cls; box.append(e); return e; };
  const glow = add("glow");
  const dots = Array.from({ length: COUNT }, (_, i) => {
    const e = add("dot"); e.style.color = COLOURS[Math.floor((i / COUNT) * COLOURS.length)];
    return { e, x: 0, y: 0 };
  });
  document.body.append(box);

  let raf = 0, last = 0, x = 0, y = 0, live = false, hot = false, text = false, heat = 0;
  const allowed = () => fine.matches && !reduced.matches && document.documentElement.dataset.motion !== "off";
  const rest = () => { live = false; heat = 0; box.classList.remove("on"); cancelAnimationFrame(raf); raf = 0; last = 0; };

  function frame(now: number) {
    raf = 0;
    if (!allowed()) return rest();
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    const follow = 1 - Math.exp(-dt * 62);
    let px = x, py = y, moving = false;
    dots.forEach((d, i) => {
      if (i) { d.x += (px - d.x) * follow; d.y += (py - d.y) * follow; } else { d.x = px; d.y = py; }
      // Each light is stretched towards the one ahead, so the trail stays one ribbon at any speed.
      const dx = px - d.x, dy = py - d.y, gap = Math.hypot(dx, dy), s = 1 - (i / COUNT) * 0.72;
      if (gap > 0.3) moving = true;
      d.e.style.transform = `translate3d(${(d.x + dx / 2).toFixed(1)}px,${(d.y + dy / 2).toFixed(1)}px,0) rotate(${Math.atan2(dy, dx).toFixed(3)}rad) scale(${(s + (gap * 1.5) / SIZE).toFixed(3)},${s.toFixed(3)})`;
      px = d.x; py = d.y;
    });
    // Brightness follows the length of the trail, so nothing glows while the pointer rests.
    const want = text ? 0 : Math.min(1, Math.hypot(px - x, py - y) / 60);
    heat += (want - heat) * (1 - Math.exp(-dt * 14));
    dots.forEach((d, i) => { d.e.style.opacity = (heat * 0.62 * (1 - i / COUNT)).toFixed(3); });
    glow.style.transform = `translate3d(${x}px,${y}px,0) scale(${hot && !text ? 1 : 0.3})`;
    if (moving || heat > 0.01) raf = requestAnimationFrame(frame);
    else { last = 0; dots.forEach((d) => { d.e.style.opacity = "0"; }); }
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !allowed()) { if (live) rest(); return; }
    x = e.clientX; y = e.clientY + DROP;
    if (!live) { live = true; dots.forEach((d) => { d.x = x; d.y = y; }); box.classList.add("on"); }
    wake();
  }, on);
  document.addEventListener("pointerover", (e) => {
    const t = e.target as Element;
    text = !!t.closest?.(TEXT); hot = !text && !!t.closest?.(HOT);
    box.classList.toggle("hot", hot);
    if (live) wake();
  }, on);
  document.documentElement.addEventListener("pointerleave", rest, on);
  addEventListener("blur", rest, on);
  return () => { stop.abort(); rest(); box.remove(); };
}
