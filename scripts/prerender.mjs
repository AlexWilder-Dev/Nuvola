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
const fonts = ['figtree', 'roboto-serif']
  .map((face) => {
    const file = assets.find((f) => f.startsWith(face + '-') && f.endsWith('.woff2'))
    if (!file) throw new Error('font file missing: ' + face)
    return `<link rel="preload" href="${ssr.BASE}assets/${file}" as="font" type="font/woff2" crossorigin />`
  })
  .join('\n    ')

// The "someone opened the preview" ping (the last script in each page template) posts to an
// ntfy.sh topic. With NTFY_TOPIC set, the built pages carry it with that topic; without one
// they leave it out, so visitors' browsers never post to the placeholder.
const topic = process.env.NTFY_TOPIC?.trim()
const PING = /\s*<script>\s*\(\(\) => \{[\s\S]*?ntfy\.sh\/YOUR-NTFY-TOPIC[\s\S]*?<\/script>/

// Each page's styles go into the page itself: on a phone the first screen then draws
// from one response instead of waiting on separate stylesheet requests.
const inlined = new Map()
async function inlineStyles(html) {
  const links = html.match(/<link rel="stylesheet"[^>]*>/g) ?? []
  for (const link of links) {
    const href = link.match(/href="([^"]+)"/)[1]
    if (!inlined.has(href)) inlined.set(href, await readFile(path.join(DIST, href.replace(ssr.BASE, '')), 'utf8'))
    html = html.replace(link, `<style>${inlined.get(href).trim()}</style>`)
  }
  return html
}

// Every page arrives drawn, so its script is not fetched with it. It is asked for once the
// first screen has been painted (photo included, where one fills it), which leaves a phone's
// connection to the words and the photo first. If the script can't be had at all, the page
// stops waiting for it and shows everything.
function deferScript(html) {
  const files = []
  html = html.replace(
    /\s*<(?:script type="module"|link rel="modulepreload") crossorigin (?:src|href)="([^"]+)"[^>]*>(?:<\/script>)?/g,
    (_, file) => {
      files.push(file)
      return ''
    },
  )
  if (!files.length) throw new Error('no script found to defer')
  const loader = `<script>
      (function (d, files) {
        var gone
        function add(tag, file, set) {
          var el = d.createElement(tag)
          set(el)
          el.crossOrigin = ''
          el[tag === 'link' ? 'href' : 'src'] = file
          d.head.appendChild(el)
        }
        function run() {
          if (gone) return
          gone = 1
          files.slice(1).forEach(function (f) {
            add('link', f, function (l) { l.rel = 'modulepreload' })
          })
          add('script', files[0], function (s) {
            s.type = 'module'
            s.onerror = function () { d.documentElement.classList.remove('js', 'seq') }
          })
        }
        function painted() {
          requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(run, 0) }) })
        }
        var photo = d.querySelector('img[fetchpriority="high"]')
        if (d.visibilityState !== 'visible') run()
        else if (photo && !photo.complete) {
          photo.addEventListener('load', function () { (photo.decode ? photo.decode() : Promise.resolve()).then(painted, painted) })
          photo.addEventListener('error', run)
          setTimeout(run, 3000)
        } else painted()
      })(document, ${JSON.stringify(files)})
    </script>`
  const out = html.replace(/(<div id="root">[\s\S]*?<\/noscript>)/, `$1\n    ${loader}`)
  if (out === html) throw new Error('nowhere to put the script loader')
  return out
}

const all = []
for (const site of ssr.sites) {
  const tplPath = path.join(DIST, site.folder, 'index.html')
  let tpl = await readFile(tplPath, 'utf8')
  if (!tpl.includes('<!--meta-->') || !tpl.includes('<!--app-->')) throw new Error('template markers missing in ' + tplPath)
  if (!PING.test(tpl)) throw new Error('the preview ping is missing from ' + tplPath)
  tpl = topic ? tpl.replace('YOUR-NTFY-TOPIC', topic) : tpl.replace(PING, '')
  tpl = await inlineStyles(tpl)
  tpl = deferScript(tpl)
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
await writeFile(
  path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n` + (ssr.INDEXABLE ? `\nSitemap: ${ssr.ORIGIN}${ssr.BASE}sitemap.xml\n` : ''),
)
await rm('dist-ssr', { recursive: true, force: true })
console.log(all.length, 'pages in the sitemap', ssr.INDEXABLE ? '(listed in search)' : '(kept out of search: noindex)')
