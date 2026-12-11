# Nuvola Pizza: demo sites

A speculative front end for Nuvola Pizza, built to pitch to the owners. It is four sites under one address: a main Nuvola site, and one for each pizzeria.

| Site | Address | Pages |
|---|---|---|
| Nuvola Pizza (main) | https://alexwilder-dev.github.io/Nuvola/ | home, privacy |
| Nuvola Brixton | https://alexwilder-dev.github.io/Nuvola/brixton/ | home, menu, Unlimited Pizza & Drinks |
| Nuvola Croydon | https://alexwilder-dev.github.io/Nuvola/croydon/ | home, menu |
| Nuvola Crystal Palace | https://alexwilder-dev.github.io/Nuvola/crystal-palace/ | home, menu |

Everything runs on static data. There is no ordering, booking or payment backend and no form: every "Book" and "Order" button opens the service Nuvola already uses (OpenTable, me&u, Boxpark, Just Eat, Uber Eats).

Each pizzeria has its own address, so an ad or a Google Business link can land on the right one. Add `?v=name` to any link to tag it in the open pings (below). Links to the earlier one-page demo (`…/#/brixton`, `…/#/croydon`) still work and open that pizzeria's site.

## Run it

```sh
npm install
npm run dev       # all four sites, at http://localhost:5173/Nuvola/
npm run build     # check the content, type-check, build, then write every page as HTML into dist/
npm run preview   # serve dist/
```

Vite, React, TypeScript, Framer Motion and React Router. `npm run build` ends with `scripts/prerender.mjs`, which writes all nine pages as real HTML with their own title, description, canonical address, link-preview tags and structured data, then the sitemap, `robots.txt` and the 404 page. A page's script is fetched only after its first screen has been painted, and takes the page over in place.

## Change what the sites say

Everything a pizzeria would change lives in `content/`, one file per site:

- `content/group.json`: the main site (dough story, people, press quote, the comparison table, social links).
- `content/brixton.json`, `content/croydon.json`, `content/crystal-palace.json`: address, phone, opening hours, one-off closures (`exceptions`), booking and ordering links, offers, reviews, delivery bundles and the full menus.

`npm run check` (run by every build) refuses a build if a pizzeria is missing its hours, a price is malformed, a link isn't https, a photo doesn't exist or a page has no title. "Open now" is worked out in London time from the hours and exceptions in these files.

Where each fact came from, and what could not be confirmed, is in `research/notes.md`. The audit of the earlier demo is in `research/audit.md`.

## Photos, marks and link previews

- `research/photos/` holds the originals: Nuvola's own photos from its website, its Just Eat and Boxpark listings and its Google Business profiles. No stock or generated images are used.
- `npm run media` makes the web files in `public/media/` (AVIF and WebP at five widths) from the list in `scripts/photos.json`.
- `src/shared/brand.json` holds the marks as outlines: the NUVOLA lettering traced from the Market Row fascia, the cloud from the mural inside, the Croydon unit sign, and the Crystal Palace capitals (`npm run sign`). `public/brand/` has the mural's pizza and the drawing from the Crystal Palace menus.
- `npm run og` makes the four link-preview images in `public/og/` (1200×630 JPG) and the icons.

## Where things live

```
index.html, brixton/, croydon/, crystal-palace/   one page template per site
content/                                          what the sites say
src/shared/                                       opening hours, photos, marks, head tags, structured data, footer
src/hub/                                          the main site
src/venue/                                        the pages every pizzeria has
src/brixton/, src/croydon/, src/crystal-palace/   each pizzeria's own colours and details
scripts/                                          prerender, photos, link-preview images, content check
```

## Deploying

`.github/workflows/pages.yml` builds and publishes `dist/` to GitHub Pages on every push to the default branch. It passes the real Pages address to the build as `SITE_URL`, so every canonical, link-preview and sitemap address is absolute and correct wherever the repository is served.

- **Open pings.** Each page template ends with a small script that posts "`<tag>` opened `<path>`" to an ntfy.sh topic the first time someone opens a link. Set a repository variable named `NTFY_TOPIC` (Settings → Secrets and variables → Actions → Variables) and the next build includes it. Until then the built pages leave the script out, so nobody's browser posts to a placeholder. Opening any page once with `#me` on the end stops your own visits being counted.
- **Search engines.** While the sites are on `github.io` every page says `noindex`, so the preview never competes with nuvolapizza.co.uk. Built for Nuvola's own domain (`SITE_URL=https://nuvolapizza.co.uk/ npm run build`) the pages are listed and the sitemap is offered. `VITE_INDEX=true` or `false` overrides either way.

Site by AlexWilder-Dev
