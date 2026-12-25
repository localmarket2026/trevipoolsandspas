# Trevi Pools & Spas (`trevipoolsandspas.ca`)

Redesigned multi-page static website for **Trevi Pools & Spas** serving **Kelowna, BC** and **Calgary, AB**, featuring Canadian-made swimming pools manufactured in Quebec for over 50 years and Lachute-built Lacus four-season hot tubs.

## Pages
- `index.html` — Sunlit 4-slide crossfading homepage (`lang="en-CA"`), filterable 9-card pool & spa gallery with zoom lightbox, *Manufactured in Quebec* heritage & structural cutaway section, interactive Western Canadian terrain selector, services, Kelowna & Calgary showrooms, FAQ accordion, and dual-branch consultation section (Kelowna live Catalyst CRM + Calgary dedicated form).
- `kelowna.html` — Kelowna & Okanagan Valley showroom page (`151 Adams Rd #3`), sloped-yard expertise, service communities, and live Catalyst CRM quote embed.
- `calgary.html` — Calgary & Southern Alberta showroom page (`4427D 72 Ave SE`), chinook freeze-thaw engineering, service communities, and dedicated Calgary quote form.
- `inground-pools.html` — Official `trevi.ca` inground lineup: Prestige, Infinity, Premium, Futura, Acero, Millenium, URBANI4, Prestige Exposed, custom Canadian liners & 80-mil membranes, model comparison table, and photo lightbox.
- `semi-inground-pools.html` — Official `trevi.ca` semi-inground lineup: Trevi Europea, Prestige Exposed, and Trevi Zenith split showcases engineered for sloped BC & AB yards.
- `above-ground-pools.html` — Official `trevi.ca` Quebec-made showroom above-ground lineup: Omega, Vega, Onyx, Phoenix & Nova (plus Alumi, Solaris, Astral & Matrix reference), comparison table, and lightbox.
- `spas.html` — Filterable Lachute-built Quebec-verified hot tubs (all 12 current models + 6 showroom exclusives) & Trevi Spartan, Crossfit, and Party swim spas with `ItemList` JSON-LD and photo lightbox.
- `services.html` — Free digital water testing, openings/closings/heat pumps, certified installations, and custom liners/80-mil membranes with `Service` JSON-LD.

## Assets & Configuration
- `css/styles.css` — Responsive Vanilla CSS architectural design system and shared subpage layout components.
- `js/main.js` — Zero-dependency interactive logic (sticky header, hero switcher, mobile drawer, collection & spa filters, terrain tabs, photo lightbox, dual-branch switcher, and Calgary quote form validation/handler).
- `assets/images/` — Locally hosted authentic Trevi pool, Lacus spa, Quebec manufacturing, service, and showroom photography.
- `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `vercel.json` — Technical SEO configuration, clean crawl rules, 301 legacy WordPress redirects, immutable asset caching, and full HTTP security headers (HSTS, CSP, XFO, XCTO, Referrer-Policy, Permissions-Policy).

## Showrooms
- **Kelowna, BC:** 151 Adams Rd #3, Kelowna, BC V1X 7T5 • Store: (778) 753-0141 • Direct: (250) 258-8202
- **Calgary, AB:** 4427D 72 Ave SE, Calgary, AB T2G 2G5 • Phone: (403) 698-8485 (Mon–Fri 9–5, Sat 10–4)

## Deploying to Vercel
1. Open [Vercel](https://vercel.com/new) and import `localmarket2026/trevipoolsandspas`.
2. Keep **Framework Preset** as `Other`, **Root Directory** as `./`, and leave **Build Command** empty (`vercel.json` configures headers, 301 redirects, clean URLs, and asset caching automatically).
3. Click **Deploy** to get your live preview URL, then attach `trevipoolsandspas.ca` under **Project Settings → Domains** when ready.
