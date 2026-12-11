// What the content files in content/*.json hold. Every fact on the four sites
// (menus, prices, hours, phones, booking and ordering links, offers, reviews)
// lives there, one file per pizzeria and one for the group.

import brixton from '../../content/brixton.json'
import croydon from '../../content/croydon.json'
import crystalPalace from '../../content/crystal-palace.json'
import group from '../../content/group.json'
import type { PhotoName } from './media'
import type { PageMeta } from './page'
import type { VenueId } from './sites'
import type { Exception, Hours } from './time'

/** A link out to where the booking or the order really happens. */
export interface Action {
  /** "Book a table" */
  label: string
  /** "Book", for the bar at the bottom of a phone */
  short: string
  /** who takes it from there: "OpenTable" */
  via: string
  href: string
}

export interface MenuItem {
  name: string
  description?: string
  /** pounds, as on the menu: "9.95". Several prices (wine by size) are separated by " / " */
  price: string
  /** marks printed beside the item on Nuvola's own menu, kept as printed */
  marks?: string[]
  /** a photo of this dish, where Nuvola has one */
  photo?: PhotoName
  /** a line on why this one is theirs */
  signature?: string
}

export interface MenuSection {
  id: string
  title: string
  note?: string
  /** headings for multi-price rows: ["175ml", "250ml", "Bottle"] */
  sizes?: string[]
  /** a list of small extras, set tighter */
  compact?: boolean
  items: MenuItem[]
}

export interface Menu {
  id: string
  title: string
  sections: MenuSection[]
}

export interface Source {
  label: string
  url: string
}

export interface Offer {
  id: string
  /** "Every Tuesday" */
  when: string
  /** "Half-price pizza" */
  title: string
  body: string
  /** small print */
  note?: string
  /** which action to offer: the venue's primary, its secondary, or a link of its own */
  cta?: 'primary' | 'secondary' | Action
  /** a page of this site with the whole story: "/unlimited/" */
  page?: string
  /** what the link to that page says, if not "How it works" */
  pageLabel?: string
  tone: 'tomato' | 'blue' | 'paper'
}

export interface Review {
  text: string
  author: string
  source: string
}

export interface Bundle {
  name: string
  price: string
  contents: string
}

export interface Venue {
  id: VenueId
  /** "Brixton Village" */
  name: string
  /** "Brixton" */
  short: string
  /** the sign over the door: "Biga pizza" */
  fascia: string
  /** one line on what kind of place it is: "The pizzeria on Market Row" */
  kind: string
  /** where it is, in a couple of words, for the door on the main site: "Market Row" */
  tag: string
  /** a sentence for the main site's door */
  door: string
  intro: string
  address: { street: string; locality: string; postcode: string; line: string; where: string }
  geo: { lat: number; lng: number }
  mapsUrl: string
  directions: string[]
  phone?: string
  hours: Hours
  /** dated changes to the usual hours */
  exceptions: Exception[]
  hoursNote?: string
  actions: { primary: Action; secondary: Action }
  /** what the main site's "which Nuvola" board says about this one, keyed by the board's rows */
  board: Record<string, string | boolean>
  features: string[]
  rating?: { score: string; count: number; checked: string; url: string }
  reviews: Review[]
  offers: Offer[]
  unlimited?: {
    title: string
    price: string
    length: string
    lede: string
    includes: string[]
    how: string[]
    smallPrint: string
    action: Action
  }
  special?: { name: string; description: string; price?: string; week?: string }
  /** for a place that works differently from a restaurant: the steps, in order */
  how?: { title: string; kicker: string; steps: string[] }
  menu: {
    intro: string
    note?: string
    menus: Menu[]
    sources: Source[]
    sourceNote?: string
    /** YYYY-MM-DD: when the menu was last checked against Nuvola's own */ checked: string
  }
  delivery?: {
    intro: string
    links: Action[]
    bundles: Bundle[]
    /** whose listing the bundles are on */ bundlesFrom?: string
    vegan?: { title: string; note?: string; items: MenuItem[] }
  }
  room: { title: string; body: string[]; photos: PhotoName[] }
  photos: { hero: PhotoName; door: PhotoName }
  seo: { image: string; imageAlt: string; priceRange: string }
  pages: PageMeta[]
}

export interface Group {
  name: string
  email: string
  socials: { label: string; handle: string; url: string }[]
  legal: string
  founded: string
  hero: { line: string; sub: string }
  dough: {
    kicker: string
    title: string
    intro: string
    hours: number
    steps: { short: string; label: string; title: string; body: string }[]
    source: Source
  }
  people: { name: string; role: string; body: string; quote?: string; photo?: PhotoName; source?: Source }[]
  press: { quote: string; by: string; url: string }[]
  board: { key: string; label: string }[]
  seo: { image: string; imageAlt: string }
  pages: PageMeta[]
}

// JSON knows an opening time as a list of strings, not as a pair; scripts/check-content.mjs
// checks every shape before each build, so the files are taken at their word here.
export const GROUP = group as unknown as Group
export const VENUES: Record<VenueId, Venue> = {
  brixton: brixton as unknown as Venue,
  croydon: croydon as unknown as Venue,
  'crystal-palace': crystalPalace as unknown as Venue,
}
export const VENUE_LIST: Venue[] = [VENUES.brixton, VENUES.croydon, VENUES['crystal-palace']]

/** "9.95" → "£9.95"; "7.50 / 9.50 / 28.00" stays split for the menu's columns */
export const pounds = (p: string) => (/^[\d.]+$/.test(p) ? '£' + (p.includes('.') ? Number(p).toFixed(2) : p) : p)
