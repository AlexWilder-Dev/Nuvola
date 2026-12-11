// schema.org data for search engines: the group, each pizzeria, its menu and breadcrumbs.
// Google's review stars only count for reviews collected on the page itself, so the
// Google ratings shown on the sites are deliberately left out of this data.

import { GROUP, VENUE_LIST, type Menu, type Venue } from './content'
import { SITES, siteUrl } from './sites'
import { specification } from './time'

const ORG_ID = siteUrl('hub') + '#organisation'
const venueId = (v: Venue) => siteUrl(v.id) + '#restaurant'

export function organisation() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: GROUP.name,
    url: siteUrl('hub'),
    logo: siteUrl('hub', 'icon-512.png'),
    image: siteUrl('hub', GROUP.seo.image),
    email: GROUP.email.toLowerCase(),
    foundingDate: GROUP.founded,
    sameAs: GROUP.socials.map((s) => s.url),
    subOrganization: VENUE_LIST.map((v) => ({ '@type': 'Restaurant', '@id': venueId(v), name: SITES[v.id].name, url: siteUrl(v.id) })),
  }
}

function menuData(v: Venue, m: Menu) {
  return {
    '@type': 'Menu',
    name: `${SITES[v.id].name}: ${m.title}`,
    url: siteUrl(v.id, 'menu/'),
    hasMenuSection: m.sections.map((s) => ({
      '@type': 'MenuSection',
      name: s.title,
      hasMenuItem: s.items.map((i) => ({
        '@type': 'MenuItem',
        name: i.name,
        ...(i.description ? { description: i.description } : {}),
        // a row of several prices (wine by the glass and bottle) carries the first
        offers: { '@type': 'Offer', price: i.price.split(' / ')[0], priceCurrency: 'GBP' },
      })),
    })),
  }
}

export function restaurant(v: Venue, withMenu = false) {
  const { primary, secondary } = v.actions
  const reserve = [primary, secondary].find((a) => /book/i.test(a.label))
  const order = [primary, secondary, ...(v.delivery?.links ?? [])].find((a) => /order/i.test(a.label))
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': venueId(v),
    name: SITES[v.id].name,
    url: siteUrl(v.id),
    image: siteUrl('hub', v.seo.image),
    ...(v.phone ? { telephone: '+44' + v.phone.replace(/\s/g, '').replace(/^0/, '') } : {}),
    email: GROUP.email.toLowerCase(),
    servesCuisine: ['Pizza', 'Neapolitan', 'Italian'],
    priceRange: v.seo.priceRange,
    address: {
      '@type': 'PostalAddress',
      streetAddress: v.address.street,
      addressLocality: v.address.locality,
      postalCode: v.address.postcode,
      addressCountry: 'GB',
    },
    geo: { '@type': 'GeoCoordinates', latitude: v.geo.lat, longitude: v.geo.lng },
    hasMap: v.mapsUrl,
    openingHoursSpecification: [
      ...specification(v.hours),
      ...v.exceptions.map((e) => ({
        '@type': 'OpeningHoursSpecification',
        validFrom: e.date,
        validThrough: e.date,
        opens: e.hours ? e.hours[0] : '00:00',
        closes: e.hours ? e.hours[1] : '00:00',
      })),
    ],
    acceptsReservations: reserve ? reserve.href : false,
    hasMenu: withMenu ? v.menu.menus.map((m) => menuData(v, m)) : siteUrl(v.id, 'menu/'),
    parentOrganization: { '@id': ORG_ID },
    potentialAction: [
      ...(reserve
        ? [
            {
              '@type': 'ReserveAction',
              target: reserve.href,
              result: { '@type': 'FoodEstablishmentReservation', name: 'Table at ' + SITES[v.id].name },
            },
          ]
        : []),
      ...(order
        ? [{ '@type': 'OrderAction', target: order.href, deliveryMethod: ['http://purl.org/goodrelations/v1#DeliveryModePickUp'] }]
        : []),
    ],
  }
}

export function breadcrumbs(v: Venue, trail: { name: string; path: string }[]) {
  const items = [
    { name: GROUP.name, url: siteUrl('hub') },
    { name: v.name, url: siteUrl(v.id) },
    ...trail.map((t) => ({ name: t.name, url: siteUrl(v.id, t.path) })),
  ]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  }
}

/** What each page of a pizzeria's site tells search engines. */
export function venueJsonLd(v: Venue, path: string): object[] {
  const page = v.pages.find((p) => p.path === path)
  if (path === '/') return [restaurant(v)]
  if (path === '/menu/') return [restaurant(v, true), breadcrumbs(v, [{ name: 'Menu', path: 'menu/' }])]
  return [restaurant(v), breadcrumbs(v, [{ name: page?.title.split(' · ')[0] ?? '', path: path.replace(/^\//, '') }])]
}

export function hubJsonLd(path: string): object[] {
  if (path !== '/') return []
  return [
    organisation(),
    { '@context': 'https://schema.org', '@type': 'WebSite', name: GROUP.name, url: siteUrl('hub'), publisher: { '@id': ORG_ID } },
  ]
}
