# Trevi Pools & Spas (`trevipoolsandspas.ca`)

Redesigned static website for **Trevi Pools & Spas** serving **Kelowna, BC** and **Calgary, AB**, featuring Canadian-made swimming pools manufactured in Quebec for over 50 years and Lachute-built Lacus four-season hot tubs.

## Structure
- `index.html` — Redesigned homepage (`lang="en-CA"`) featuring the hero showcase, filterable pool & spa collection gallery with zoom lightbox, *Manufactured in Quebec* heritage & structural cutaway section, interactive Western Canadian backyard terrain selector, full-service care cards, Kelowna & Calgary showrooms, FAQ accordion, consultation form, and upgraded JSON-LD (`Organization`, `WebSite`, Kelowna & Calgary `HomeAndConstructionBusiness` / `Store`, and `FAQPage`).
- `css/styles.css` — Responsive Vanilla CSS architectural design system.
- `js/main.js` — Zero-dependency interactive logic (sticky header, mobile drawer, collection filters, terrain tabs, lightbox modal, consultation pre-fill & validation).
- `assets/images/` — Locally hosted Trevi pool, Lacus spa, Quebec manufacturing, service, and showroom photography.
- `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `vercel.json` — Technical SEO configuration, clean crawl rules, immutable asset caching, and full HTTP security headers (HSTS, CSP, XFO, XCTO, Referrer-Policy, Permissions-Policy).

## Showrooms
- **Kelowna, BC:** 151 Adams Rd #3, Kelowna, BC V1X 7T5 • (778) 753-0141
- **Calgary, AB:** 4427D 72 Ave SE, Calgary, AB T2G 2G5 • (403) 698-8485

## Deploying to Vercel
1. Open [Vercel](https://vercel.com/new) and import `localmarket2026/trevipoolsandspas`.
2. Keep **Framework Preset** as `Other`, **Root Directory** as `./`, and leave **Build Command** empty (`vercel.json` configures headers, clean URLs, and asset caching automatically).
3. Click **Deploy** to get your live preview URL, then attach `trevipoolsandspas.ca` under **Project Settings → Domains** when ready.
