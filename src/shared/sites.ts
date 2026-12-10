// Where each Nuvola site lives. All four are folders of one address: the main
// site at the base, and each pizzeria in its own folder.

export type SiteId = 'hub' | 'brixton' | 'croydon' | 'crystal-palace'
export type VenueId = Exclude<SiteId, 'hub'>

export const VENUE_IDS: VenueId[] = ['brixton', 'croydon', 'crystal-palace']

// import.meta.env exists in the Vite build; plain Node scripts get the defaults
const env: Record<string, string | undefined> = import.meta.env ?? {}
export const ORIGIN: string = env.VITE_ORIGIN || 'https://alexwilder-dev.github.io'
export const BASE: string = env.BASE_URL || '/Nuvola/'

/** Whether search engines may list the pages. A preview on github.io stays out of
    search so it never competes with nuvolapizza.co.uk; on Nuvola's own domain the
    pages are listed. VITE_INDEX=true or false overrides it. */
export const INDEXABLE: boolean = env.VITE_INDEX ? env.VITE_INDEX === 'true' : !/\.github\.io$/.test(new URL(ORIGIN).host)

export const SITES: Record<SiteId, { name: string; folder: string }> = {
  hub: { name: 'Nuvola Pizza', folder: '' },
  brixton: { name: 'Nuvola Brixton', folder: 'brixton/' },
  croydon: { name: 'Nuvola Croydon', folder: 'croydon/' },
  'crystal-palace': { name: 'Nuvola Crystal Palace', folder: 'crystal-palace/' },
}

/** Path on this origin, e.g. /Nuvola/brixton/menu/ */
export function sitePath(id: SiteId, sub = '') {
  return BASE + SITES[id].folder + sub.replace(/^\//, '')
}

/** Absolute URL, for canonical links, sitemaps and structured data. */
export function siteUrl(id: SiteId, sub = '') {
  return ORIGIN + sitePath(id, sub)
}

/** A file in the shared public folder, e.g. media and link-preview images. */
export function asset(file: string) {
  return BASE + file.replace(/^\//, '')
}

/** React Router basename for a site. It keeps the trailing slash, so a site's
    home page reads /brixton/ (the address search engines are given). */
export function basename(id: SiteId) {
  return sitePath(id)
}
