# alamcapitals

Source code of the ALAM CAPITALS LIMITED website, [www.alamcap.com](https://www.alamcap.com).

The site has six main pages (Home, About Us, Research, Services, Products and Contact Us), and a page for the proposed share offering at `/investors`, with animated scenes drawn from the ALAM logo. It is built with Next.js 16, React 19 and TypeScript, and has no database or tracking. WhatsApp is the only way to get in touch.

This repository holds the source only. The live site runs on the company's own server, so pushing here does not change it.

## Run it on your computer

You need Node.js 22.18 or newer.

```bash
npm ci
cp .env.example .env     # then fill in WHATSAPP_NUMBER
npm run dev              # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site with live reload |
| `npm run build` | Makes the production build |
| `npm run typecheck` | Checks the TypeScript |

## Settings

Settings live in `.env`, which is never committed. `.env.example` lists them.

| Setting | Purpose |
| --- | --- |
| `WHATSAPP_NUMBER` | Number that `/whatsapp` forwards to, digits only. Required. Keep it out of the code and off the pages. |
| `SITE_ORIGIN` | Public address of the site, used in links and the sitemap |
| `NEXT_PUBLIC_CAREERS_URL` | Shows a Careers link in the footer. Read when building. |
| `NEXT_PUBLIC_OFFER_OPEN` | `1` opens the share offering (`/investors`, its links and registration). Read when building. |
| `OFFER_REVIEW_KEY` | Shows a marked draft of the offering at `/offer-review/<key>`, with registration switched off. Once the offering is open, it forwards to `/investors` |
| `NOINDEX` | `1` keeps search engines out of a test copy. Read when building. |

## Where things are

- `lib/content.ts`: all page text, the address and the navigation
- `components/ShareOffering.tsx`, `app/investors/`: the share offering's storyboard, registration form and link picture. Its figures are in `offer` in `lib/content.ts`. The form stores nothing: `/investors/register` checks it and forwards to the chat with the details filled in. The page is linked from the lower part of Home and the footer, not from the menu. Once open, `/invest` and the review address forward to it
- `app/`: the pages, icons and link share image; `app/globals.css` holds the styles and page motion
- `components/`: header, footer, WhatsApp button, policies and drawings
- `lib/logo.ts`, `components/Lotus.tsx`: the logo's shape and colours
- `lib/motion/`: the animated scenes. `engine.ts` runs them, `shapes.ts` and `mind.ts` hold the particle shapes, and `tower.ts` and `horizon.ts` draw Merdeka 118
- `app/cursor/`, `lib/motion/cursor.ts`: the logo mouse pointer (a CSS cursor at the end of `globals.css`) and the light that follows it
- `lib/whatsapp.ts`: the opening message for each topic. Pages link to `/whatsapp?about=<topic>`, which forwards to the chat
- `scripts/preview/`: builds the whole site into one HTML file, with `npm run build && node --env-file=.env scripts/preview/build.mjs preview.html`. That file contains the WhatsApp number, so do not commit it

All motion stops for visitors who prefer reduced motion, and the footer has a pause button.

## Deploy

The site runs as a standalone Node.js server under pm2, behind Nginx.

1. With `.env` filled in, build and package the site:

   ```bash
   npm ci && npm run build
   ./deploy/pack.sh        # makes alam-release.tar.gz
   ```

   The package includes the values in `.env`, so treat it as private.
2. Copy `alam-release.tar.gz` and `deploy/install.sh` to the server.
3. On the server, run `bash install.sh alam-release.tar.gz`. It unpacks a new release, switches to it, reloads pm2 and keeps the last five releases.

First time only: install `deploy/nginx-alamcap.conf` as the Nginx site, then add an HTTPS certificate, for example with certbot. Server-side settings go in the `shared/.env` file that the installer creates from `deploy/env.example`, and they override the packaged ones.

To roll back, point the `current` link at the previous folder in `releases/` and reload pm2.

Never commit passwords, keys, server addresses or `.env` files.

## Credits and rights

The Outfit and Figtree fonts are under the SIL Open Font License. The globe uses Natural Earth data (public domain). All other content belongs to ALAM CAPITALS LIMITED or its respective owners.
