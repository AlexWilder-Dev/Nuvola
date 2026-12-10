import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Four sites, one build: the main Nuvola site at the base, and each pizzeria in
// its own folder. Pages are prerendered after the build (scripts/prerender.mjs),
// so every address is a real page for search engines and link previews.
//
// SITE_URL is the address the sites are served at. The Pages workflow passes the
// real one; the default is this repository's GitHub Pages address.
const SITE_URL = new URL((process.env.SITE_URL ?? 'https://alexwilder-dev.github.io/Nuvola/').replace(/\/?$/, '/'))
const BASE = SITE_URL.pathname
process.env.VITE_ORIGIN ??= SITE_URL.origin
// today in London, shared by the client and prerender builds
const BUILD_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date())
const VENUES = ['brixton', 'croydon', 'crystal-palace']

// In development, deep links inside a site load that site's page.
function siteFallback(): Plugin {
  return {
    name: 'site-fallback',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query] = (req.url ?? '').split('?')
        for (const v of VENUES) {
          const root = `${BASE}${v}/`
          if (path.startsWith(root) && path !== root && !/\.[a-z0-9]+$/i.test(path)) req.url = root + (query ? '?' + query : '')
        }
        next()
      })
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  base: BASE,
  appType: 'mpa',
  define: { __BUILD_DAY__: JSON.stringify(process.env.BUILD_DAY ?? BUILD_DAY) },
  plugins: [react(), siteFallback()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: isSsrBuild
      ? undefined
      : {
          input: {
            hub: 'index.html',
            brixton: 'brixton/index.html',
            croydon: 'croydon/index.html',
            'crystal-palace': 'crystal-palace/index.html',
          },
        },
  },
}))
