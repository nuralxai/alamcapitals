// Builds the single-file preview from the production build.
//   npm run build && npx --yes esbuild --version && node --env-file=.env scripts/preview/build.mjs out.html
// dialogs.html is a saved copy of components/PolicyDialogs.tsx: refresh it if that component changes.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chatUrl } from "../../lib/whatsapp.ts";
const root = path.resolve(import.meta.dirname, "../.."), here = import.meta.dirname, out = process.argv[2] ?? "preview.html";
const rd = (f) => fs.readFileSync(f, "utf8"), app = path.join(root, ".next/server/app");
const PAGES = { home: "index", "about-us": "about-us", research: "research", services: "services", products: "products", "contact-us": "contact-us" };
const link = (h) => {
  if (!h.startsWith("/") || h.startsWith("//")) return null;
  const u = new URL(h, "http://x");
  if (u.pathname === "/whatsapp") return `href="${chatUrl(u.searchParams.get("about")).replaceAll("&", "&amp;")}"`; // no server behind the preview
  const id = u.hash.slice(1) || (u.pathname === "/" ? "home" : u.pathname.slice(1));
  return `href="#${id}"`;
};
const clean = (s) => s.replace(/<!--.*?-->/g, "").replace(/src="\/([\w-]+\.webp)"/g, (_, f) => `src="data:image/webp;base64,${fs.readFileSync(path.join(root, "public", f)).toString("base64")}"`).replace(/href="([^"]*)"/g, (m, h) => link(h.replaceAll("&amp;", "&")) ?? m);
const cut = (s, a, b) => s.slice(s.indexOf(a), s.lastIndexOf(b) + b.length);
const src = Object.fromEntries(Object.entries(PAGES).map(([k, f]) => [k, rd(path.join(app, `${f}.html`))]));

let css = [...src.home.matchAll(/href="(\/_next\/static\/[^"]+\.css)[^"]*"/g)].map((m) => m[1]).filter((x, i, a) => a.indexOf(x) === i)
  .map((f) => path.join(root, ".next", f.replace("/_next/", ""))).map((f) => rd(f).replace(/url\(([^)]+\.(woff2|webp))[^)]*\)/g, (_, u, x) => `url(data:${x === "webp" ? "image/webp" : "font/woff2"};base64,${fs.readFileSync(path.resolve(path.dirname(f), u.replace(/["']/g, ""))).toString("base64")})`)).join("\n");
const js = execFileSync(process.env.ESBUILD ?? "npx", [...(process.env.ESBUILD ? [] : ["esbuild"]), "--bundle", "--format=iife", "--target=es2022", `--alias:@=${root}`, "--loader:.ts=ts"], { input: `import {start} from "@/lib/motion/engine"; window.alamEngine = start();`, cwd: root }).toString();

const pages = Object.entries(src).map(([k, h]) => {
  const m = clean(cut(h, "<main", "</main>")).replace(/^<main[^>]*>|<\/main>$/g, "");
  return `<div class="pg" data-page="${k}" data-title="${h.match(/<title>(.*?)<\/title>/)[1]}" hidden>${m}</div>`;
}).join("\n");
const cls = src.home.match(/<html[^>]*class="([^"]*)"/)[1];
const header = clean(cut(src.home, "<header", "</header>")).replace(/ aria-current="page"/g, ""), footer = clean(cut(src.home, "<footer", "</footer>"));
fs.writeFileSync(out, `<!DOCTYPE html><html lang="en" class="${cls}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ALAM Capitals website preview</title>
<link rel="artifact-thumbnail" href="thumb.png">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${fs.readFileSync(path.join(root, "app/icon.svg")).toString("base64")}">
<meta name="claude:search" content="Test preview of the ALAM CAPITALS LIMITED company website, with its Home, About Us, Research, Services, Products and Contact Us pages in one page. A glowing 3D lotus made of glass petals and particles reshapes itself into a wave, strands, a network and a globe as visitors scroll and move between pages, over deep green scenes and bright petal colour fields.">
<style>${css}\n[hidden]{display:none!important}</style></head><body><a href="#main" class="skip">Skip to main content</a><canvas data-field aria-hidden="true"></canvas>
${header}<main id="main">${pages}</main>${footer}${clean(cut(src.home, '<a class="wa"', "</a>").replace(/(<\/a>)[\s\S]*/, "$1"))}${clean(rd(path.join(here, "dialogs.html")))}
<script>{\n${rd(path.join(here, "client.js"))}\n}</script>
<script>${js.replaceAll("</script", "<\\/script")}</script></body></html>`);
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
