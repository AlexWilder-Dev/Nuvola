// Server entry: renders every page of the four sites to HTML at build time.
import { StrictMode, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App as HubApp } from './hub/App'
import { GROUP, VENUES } from './shared/content'
import { headTags } from './shared/head'
import { preload, type PhotoName } from './shared/media'
import type { PageMeta } from './shared/page'
import { hubJsonLd, venueJsonLd } from './shared/schema'
import { basename, sitePath, siteUrl, BASE, INDEXABLE, ORIGIN, SITES, VENUE_IDS, type SiteId } from './shared/sites'
import { FRONT_SIZES, VenueApp } from './venue/App'

interface Site {
  id: SiteId
  app: ReactNode
  pages: PageMeta[]
  image: string
  imageAlt: string
  jsonLd: (path: string) => object[]
  /** the photo that fills the first screen of a page, fetched early */
  hero: (path: string) => { name: PhotoName; sizes: string } | undefined
}

const LIST: Site[] = [
  {
    id: 'hub',
    app: <HubApp />,
    pages: GROUP.pages,
    image: GROUP.seo.image,
    imageAlt: GROUP.seo.imageAlt,
    jsonLd: hubJsonLd,
    hero: () => undefined,
  },
  ...VENUE_IDS.map((id): Site => {
    const v = VENUES[id]
    return {
      id,
      app: <VenueApp id={id} />,
      pages: v.pages,
      image: v.seo.image,
      imageAlt: v.seo.imageAlt,
      jsonLd: (path) => venueJsonLd(v, path),
      hero: (path) => (path === '/' ? { name: v.photos.hero, sizes: FRONT_SIZES } : undefined),
    }
  }),
]

export const sites = LIST.map((s) => ({ id: s.id, folder: SITES[s.id].folder, pages: s.pages }))
export { ORIGIN, BASE, INDEXABLE }

const find = (id: SiteId) => LIST.find((x) => x.id === id)!

export function render(id: SiteId, path: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={sitePath(id, path)} basename={basename(id)}>
        {find(id).app}
      </StaticRouter>
    </StrictMode>,
  )
}

export function head(id: SiteId, path: string) {
  const s = find(id)
  const m = s.pages.find((p) => p.path === path) ?? s.pages[0]
  const hero = s.hero(path)
  const early = hero ? preload(hero.name, hero.sizes) : undefined
  return (
    (early
      ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${early.srcset}" imagesizes="${early.sizes}" fetchpriority="high" />\n    `
      : '') +
    headTags({
      title: m.title,
      description: m.description,
      url: siteUrl(id, m.redirect ?? path),
      // same host, so the move works wherever the build is served
      redirectTo: m.redirect ? sitePath(id, m.redirect) : undefined,
      siteName: SITES[id].name,
      image: siteUrl('hub', m.image ?? s.image),
      imageAlt: m.imageAlt ?? s.imageAlt,
      jsonLd: s.jsonLd(path),
    })
  )
}

export function url(id: SiteId, path: string) {
  return siteUrl(id, path)
}
