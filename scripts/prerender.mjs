// Writes every page of the four sites as real HTML after `vite build`, so search
// engines and link previews see each page's content, title and structured data.
// Also writes the sitemap, robots.txt and the 404 page.
//
//   vite build && vite build --ssr src/ssr.tsx --outDir dist-ssr && node scripts/prerender.mjs

import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
const ssr = await import(pathToFileURL(path.resolve('dist-ssr/ssr.js')).href)

// The two typefaces every first screen uses, fetched alongside the stylesheet
// rather than after it, so the text doesn't reflow when they arrive
const assets = await readdir(path.join(DIST, 'assets'))
const fonts = ['roboto-serif', 'figtree']
  .map((face) => {
    const file = assets.find((f) => f.startsWith(face + '-') && f.endsWith('.woff2'))
    if (!file) throw new Error('font file missing: ' + face)
    return `<link rel="preload" href="${ssr.BASE}assets/${file}" as="font" type="font/woff2" crossorigin />`
  })
  .join('\n    ')

// The "someone opened the demo" ping posts to this ntfy.sh topic (see README)
const topic = process.env.NTFY_TOPIC?.trim()

const all = []
for (const site of ssr.sites) {
  const tplPath = path.join(DIST, site.folder, 'index.html')
  let tpl = await readFile(tplPath, 'utf8')
  if (!tpl.includes('<!--meta-->') || !tpl.includes('<!--app-->')) throw new Error('template markers missing in ' + tplPath)
  if (topic) tpl = tpl.replace('YOUR-NTFY-TOPIC', topic)
  for (const page of site.pages) {
    const app = ssr.render(site.id, page.path)
    const html = tpl.replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, fonts + '\n    ' + ssr.head(site.id, page.path)).replace('<!--app-->', app)
    const out = path.join(DIST, site.folder, page.path, 'index.html')
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, html)
    if (!page.hidden && !page.redirect) all.push(ssr.url(site.id, page.path))
    console.log('page', path.relative(DIST, out), (html.length / 1024).toFixed(0) + 'kB')
  }
}

// GitHub Pages serves 404.html for anything it can't find
const hub = await readFile(path.join(DIST, 'index.html'), 'utf8')
const folders = ssr.sites.filter((s) => s.folder).map((s) => s.folder.replace(/\/$/, ''))
await writeFile(
  path.join(DIST, '404.html'),
  hub
    .replace(/<title>[^<]*<\/title>/, '<title>Page not found · Nuvola Pizza</title>')
    .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />')
    // a missing page under one pizzeria goes to that pizzeria's home page; anything else to the main site
    .replace(
      '</head>',
      `<script>(function(){var b='${ssr.BASE}',p=location.pathname,m=p.match(new RegExp('^'+b.replace(/\\//g,'\\\\/')+'(${folders.join('|')})(\\\\/|$)'));location.replace(m?b+m[1]+'/':b)})()</script>\n  </head>`,
    )
    // this copy of the main page isn't the page at this address, so the app draws it afresh
    .replace('<div id="root">', '<div id="root" data-fresh>'),
)

const today = new Date().toISOString().slice(0, 10)
await writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    all.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`,
)
// crawlers may still visit a preview build (that is how they read its "noindex"), but it offers no sitemap
await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n` + (ssr.INDEXABLE ? `\nSitemap: ${ssr.ORIGIN}${ssr.BASE}sitemap.xml\n` : ''))
await rm('dist-ssr', { recursive: true, force: true })
console.log(all.length, 'pages in the sitemap', ssr.INDEXABLE ? '(listed in search)' : '(kept out of search: noindex)')
