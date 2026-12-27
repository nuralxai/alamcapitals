# alamcapitals

Source code of the ALAM CAPITALS LIMITED website, [www.alamcap.com](https://www.alamcap.com).

The site has six main pages (Home, About Us, Research, Services, Products and Contact Us), and a page that calls for angel investors at `/investors`, with animated scenes drawn from the ALAM logo. It is built with Next.js 16, React 19 and TypeScript, and has no database server or tracking. Angel investor registrations are kept in a file on the server and handled at `/admin`. WhatsApp is the only way to get in touch.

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
| `NEXT_PUBLIC_OFFER_OPEN` | `1` opens the call for angel investors (`/investors`, its links and registration). Read when building. |
| `OFFER_REVIEW_KEY` | Shows a marked draft of the offering at `/offer-review/<key>`, with registration switched off. Once the offering is open, it forwards to `/investors` |
| `ADMIN_USER`, `ADMIN_PASSWORD_HASH` | Sign-in for `/admin`, with a temporary password. `npm run password` makes the hash. Without them the admin area does not exist. |
| `ADMIN_OLD_USER`, `ADMIN_OLD_PASSWORD_HASH` | An earlier login. It works without codes until `ADMIN_USER` has finished the first sign-in, then never again. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Mail server that sends the registration alerts, always over TLS (from the start on ports 465 and 2465, STARTTLS on others). Never package the password: it belongs in the server's `shared/.env`. |
| `MAIL_FROM`, `ALERT_TO` | Sender and recipient of the alerts |
| `DATA_DIR` | Folder for the registrations, outside the release. `deploy/run.sh` sets it on the server; `./data` otherwise. |
| `NOINDEX` | `1` keeps search engines out of a test copy. Read when building. |

## Where things are

- `lib/content.ts`: all page text, the address and the navigation
- `components/ShareOffering.tsx`, `app/investors/`: the angel round's storyboard, registration form and link picture. Its figures are in `offer` in `lib/content.ts`: `raise` US dollars buy `dilution` percent, and every percentage follows from those two (the picture `components/share-offering.jpg` is drawn separately). `/investors/register` checks the form, saves it and forwards to the chat with the details filled in. The page is linked from the lower part of Home and the footer, not from the menu. Once open, `/invest` and the review address forward to it
- `app/admin/`, `lib/admin.ts`, `lib/totp.ts`, `lib/registry.ts`: the admin area at `/admin`, which nothing links to. Registrations move through Applied, Under review, Allocated and Declined, with notes and a CSV export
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

## Registrations and personal data

Everything is in `DATA_DIR` (`/var/www/alam/shared/data` on the server, readable by the site's user only), so a new release leaves it alone:

- `registrations.jsonl`: one line per registration or change. Back this file up. The site must run as one process (`instances: 1` in `deploy/ecosystem.config.js`).
- `accounts.json`: for each admin login the password hash, the authenticator secret and the hashes of the unused recovery codes. Do not delete it: that would bring back the temporary password and the earlier login.
- `alerts.json`: references of registrations whose alert email has not been sent yet.
- `admin.json`: the changed password of the earlier login, no longer written.

Deleting a registration in the admin area removes the person's details and history from the file. Never commit this folder.

## Email alerts

Each new registration sends an email to `ALERT_TO` with the name, country, amount and a link to the admin area, where the contact details are. The registration is saved first, so it never depends on the email. If the mail server fails, the site tries again, at most an hour apart, also after a restart, and `/admin` shows a notice.

To switch the alerts on, or change the password, run this on the server as the user that runs the site. It asks for the SMTP password, sends a test email, saves the password only if that worked, and restarts the site:

```bash
node /var/www/alam/current/deploy/alert-setup.mjs
```

## Admin sign-in

The first sign-in with the temporary password asks for a new password, shows a QR code for an authenticator app and then eight recovery codes. After that, every sign-in needs the password and a code. Five wrong tries lock it for 15 minutes.

- New phone: sign in with the old one or a recovery code, then "Password and authenticator" and "Set up again".
- Phone and recovery codes both lost: on the server, as the user that runs the site, `node /var/www/alam/current/deploy/admin-reset.mjs phone <user>`. The next sign-in sets up a new app.
- Password lost: the same with `password` instead of `phone`. It prints a new temporary password.
