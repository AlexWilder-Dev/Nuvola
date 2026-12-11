# Audit of the October demo, and what replaced it

The first demo (October 2026) was a single page that switched between Brixton and Croydon. It was audited on 10 December 2026 for accuracy, whether everything on it worked, how search engines and link previews saw it, accessibility, speed and upkeep. This is what was found and what the rebuild does about each point.

## Findings

### Accuracy

| Found | Now |
|---|---|
| Crystal Palace, opened 6 November 2026, was missing | Its own site: hours, phone, booking, delivery, the full printed menu, half-price Mondays |
| Google ratings were October's (4.9 from 462; 4.4 from 102) | Checked 10 Dec: Brixton 4.8 (475), Croydon 4.3 (104), Crystal Palace 4.4 (54), each dated in the content file |
| "Chef Fabio" was presented as running the Brixton kitchen on the strength of a search-engine snippet | Removed. A real, credited Google review that names him is quoted instead |
| "This week's special" was an empty placeholder | Says there is a weekly special and points to Instagram; no pizza is named because none could be confirmed |
| The Brixton OpenTable link had lost `ot_source=Restaurant%20website` | Restored exactly as on nuvolapizza.co.uk, so bookings are attributed to their own site |
| Croydon was linked to Just Eat for delivery | Just Eat is collection-only there now; the button says so, and Uber Eats is the delivery link |
| No Christmas hours | Croydon shows Christmas Day closed and Boxpark's early Boxing Day close (Boxpark's published hours); nothing is invented for the other two |

### Working

| Found | Now |
|---|---|
| A contact form that showed "sent" without sending anything | No form. Phone, email, maps, booking and ordering are real links |
| The Brixton/Croydon switch and menu tabs were announced as radio buttons and tabs but did not answer to arrow keys | Real links between real pages; the list of pizzerias is a native disclosure that closes on Escape |
| No way to skip to the content by keyboard | Skip link on every page; one `h1` per page; landmarks labelled |
| Nothing at all without JavaScript (empty page) | Every page is complete HTML before any script runs; without JavaScript everything is still readable and every link works |
| A mistyped address showed GitHub's 404 | A 404 page that sends you to the right pizzeria's home page, or the main site |

### Search engines and link previews

| Found | Now |
|---|---|
| One address for everything. `#/brixton` and `#/croydon` are invisible to servers, so both shared one title, one description and one preview picture | Nine pages, each with its own title, description, canonical address and Open Graph and Twitter tags, all absolute. Four preview pictures (1200×630 JPG, 92–108 KB): the main site and one per pizzeria |
| No structured data | `Organization` on the main site; `Restaurant` for each pizzeria with address, coordinates, phone, opening hours, booking and ordering links; `Menu` with sections, items and prices on each menu page; breadcrumbs |
| No sitemap, robots.txt or 404 page | All three written by the build. The preview on github.io is `noindex`; built for Nuvola's own domain it is listed |
| Old ad links would break in a rebuild | `…/#/brixton` and `…/#/croydon` forward to the new sites and keep any `?v=` tag |

### Accessibility

| Found | Now |
|---|---|
| axe: 26 colour-contrast failures across the two views (sky blue `#4a8fc4` on cream is 3.06:1) | axe: 0 violations on all nine pages, at phone and desktop sizes |
| Lighthouse accessibility 97 | 100 on every page |
| Photos without width and height | Every photo carries its size, so nothing moves as it loads (layout shift 0) |
| The pizza sheet did not hold keyboard focus | A dialog that takes focus, keeps it, closes on Escape and returns focus to the pizza you opened |
| Motion ignored "reduce motion" in places | Motion is kept to the sign painting on, the open stamp and the drifting cloud, and all of it stops with reduced motion |

### Speed (Lighthouse, phone, simulated slow 4G)

| | October demo | Rebuild, worst of nine pages | Rebuild, home pages |
|---|---|---|---|
| Performance | 80 | 96 | 99–100 |
| First paint | 1.6 s | 0.8 s | 0.8 s |
| Largest paint | 3.8 s | 2.1 s | 0.8–2.1 s |
| Blocking time | 360 ms | 210 ms | 40–70 ms |
| Layout shift | 0 | 0 | 0 |

Measured on the built pages served locally. On the live site (11 December, five pages: the four home pages and the Crystal Palace menu) performance was 99–100, accessibility 100 and best practices 100; the search score is held at 66 only by the deliberate `noindex`.

What changed: pages arrive as finished HTML with their styles inside them; the first photo is announced in the page head in a size chosen for the screen (AVIF, with WebP behind it); fonts are two small variable files; the script (which used to be 463 KB before anything showed) is fetched only after the first screen has been painted, and the animation code after that.

### Design rules

| Found | Now |
|---|---|
| The bottom action bar used a frosted-glass blur | Solid bar in the pizzeria's own colour |
| Both sites shared one layout with a colour swap | Each pizzeria has its own sign, colours, first screen and menu sheet, taken from the place itself |

### Upkeep and privacy

| Found | Now |
|---|---|
| Content lived in a TypeScript file with no checks | One JSON file per site in `content/`, checked before every build (hours, prices, links, photos, page titles) |
| Styles had grown across four files | Shared styles, one file for the main site, one for the pizzeria pages, and a small one per pizzeria |
| The open ping posted to a placeholder topic from every visitor's browser | The script is in every template; the build includes it only when the `NTFY_TOPIC` repository variable is set |
| Customer photos had been saved alongside Nuvola's own | Only Nuvola's own photos are shown. Two customer photos of the printed menus are kept as evidence for prices and never displayed |
| The first four commits carry a personal email address | New commits use the GitHub no-reply address. Rewriting the old ones needs the owner's say-so |

## Checks run on the rebuild

- `npm run check`: 3 pizzerias, 160 menu items, every photo present.
- axe (WCAG 2.1 A and AA rules) on all nine pages at 390×844 and 1440×900, and again on the live pages.
- Lighthouse on all nine pages, phone and desktop.
- By hand, in a browser: old `#/croydon` link with a `?v=` tag lands on the Croydon site and pings once; a pizza opens, traps focus, closes on Escape and returns focus; moving between pages updates the title and canonical address; the list of pizzerias shows live open/closed and closes on Escape; "Your usual" appears on the main site after a visit to a pizzeria; no console errors; nothing is redrawn when the script takes over a page.
- Without JavaScript, and with reduced motion.
- Every outside link (18: booking, ordering, maps, menus, social, press) requested once. Twelve answered. Just Eat and Uber Eats turn away a plain scripted request (their five links are the listings the delivery prices and bundles were read from on 10 December). OpenTable refuses automated visits altogether, so its two links are exactly as given on nuvolapizza.co.uk and on Nuvola's Google profile and should be clicked through once by hand.

## Still open

- OpenTable refuses automated visits, so the Crystal Palace booking page and the days and times of Unlimited Pizza & Drinks could not be read.
- No drinks menu or Christmas hours were found for Crystal Palace; no Christmas hours for Brixton.
- Nuvola has published one photo of Crystal Palace. Photos of the room would lift that site most.
