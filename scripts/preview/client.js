// Navigation for the single-file preview.
const pages = ["home","services","products","about-us","contact-us"];
const pgs = [...document.querySelectorAll(".pg")];
const nav = document.getElementById("site-nav"), mbtn = document.querySelector(".menu-btn");
function show(page){
  pgs.forEach(p => p.hidden = p.dataset.page !== page);
  const cur = pgs.find(p => p.dataset.page === page); document.title = cur.dataset.title + " (preview)";
  document.querySelectorAll("header a, footer a").forEach(a => {
    const h = a.getAttribute("href"); if (h === "#" + page) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
  });
  requestAnimationFrame(() => window.alamEngine?.refresh());
}
function route(first){
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === "privacy" || h === "terms") { if (pgs.every(p => p.hidden)) show("home"); openDlg(h); return; }
  if (!h || h === "main" || pages.includes(h)) { show(h && h !== "main" ? h : "home"); if (!first) window.scrollTo({top:0,behavior:"instant"}); return; }
  const el = document.getElementById(h);
  const pg = el && el.closest(".pg");
  show(pg ? pg.dataset.page : "home");
  if (el) setTimeout(() => el.scrollIntoView({behavior:"instant"}), 0); else window.scrollTo({top:0,behavior:"instant"});
}
let opener = null;
function openDlg(k){ const d = document.getElementById(k + "-title")?.closest("dialog"); if (d && !d.open) { opener = document.activeElement; try { d.showModal(); } catch { d.setAttribute("open",""); } } }
document.querySelectorAll("dialog").forEach(d => {
  d.querySelector("[data-close]").addEventListener("click", () => d.close());
  d.addEventListener("close", () => { if (/^#(privacy|terms)$/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); opener?.focus?.(); });
});
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
  const h = a.getAttribute("href").slice(1);
  mbtn.setAttribute("aria-expanded","false"); nav.classList.remove("open"); mbtn.textContent = "Menu";
  if (h === "privacy" || h === "terms") { e.preventDefault(); openDlg(h); return; }
  if (location.hash === "#" + h) { e.preventDefault(); route(); }
});
window.addEventListener("hashchange", () => route());
mbtn.addEventListener("click", () => { const o = !nav.classList.contains("open"); nav.classList.toggle("open", o); mbtn.setAttribute("aria-expanded", String(o)); mbtn.textContent = o ? "Close" : "Menu"; });
document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { mbtn.click(); mbtn.focus(); } });

route(true);
