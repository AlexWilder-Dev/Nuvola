// Checks the content files before every build, so a slip in content/*.json stops
// the build instead of reaching the sites: hours and prices in the right shape,
// links that are real https addresses, photos that exist, pages that are described.

import { readFileSync } from 'node:fs'

const read = (f) => JSON.parse(readFileSync(f, 'utf8'))
const photos = read('src/shared/media-manifest.json')
const group = read('content/group.json')
const venues = ['brixton', 'croydon', 'crystal-palace'].map((id) => [id, read(`content/${id}.json`)])
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const problems = []
const bad = (where, what) => problems.push(`${where}: ${what}`)

const time = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)
const span = (s) => s === null || (Array.isArray(s) && s.length === 2 && time(s[0]) && time(s[1]) && s[0] < s[1])
const link = (u) => /^(https:\/\/[^\s]+|mailto:[^\s]+|tel:[\d+]+)$/.test(u)
const price = (p) => p.split(' / ').every((x) => /^\d+\.\d{2}$/.test(x))
const text = (t) => typeof t === 'string' && t.trim() === t && t.length > 0
const photo = (where, name) => photos[name] || bad(where, `no photo called "${name}" (see scripts/photos.json)`)

function pages(where, list) {
  if (!list?.length || list[0].path !== '/') bad(where, 'the first page must be "/"')
  for (const p of list ?? []) {
    if (!/^\/([a-z-]+\/)*$/.test(p.path)) bad(where, `page path "${p.path}" must start and end with a slash`)
    if (!text(p.title) || p.title.length > 70) bad(where, `${p.path}: the title should be 1–70 characters`)
    if (!text(p.description) || p.description.length < 50 || p.description.length > 200)
      bad(where, `${p.path}: the description should be 50–200 characters (it is ${p.description?.length})`)
  }
}

function action(where, a) {
  if (!a || !text(a.label) || !text(a.short) || !text(a.via)) bad(where, 'an action needs label, short and via')
  else if (!link(a.href)) bad(where, `"${a.label}" has a link that is not https: ${a.href}`)
}

for (const [id, v] of venues) {
  if (v._draft) bad(id, 'still marked as a draft')
  if (v.id !== id) bad(id, `id should be "${id}"`)
  for (const k of ['name', 'short', 'fascia', 'kind', 'tag', 'door', 'intro']) if (!text(v[k])) bad(id, `${k} is missing`)
  for (const k of ['street', 'locality', 'postcode', 'line', 'where']) if (!text(v.address?.[k])) bad(id, `address.${k} is missing`)
  if (!/^[A-Z]{1,2}\d[\dA-Z]? \d[A-Z]{2}$/.test(v.address?.postcode ?? '')) bad(id, 'the postcode does not look like a UK postcode')
  if (!(v.geo?.lat > 51 && v.geo?.lat < 52 && v.geo?.lng > -1 && v.geo?.lng < 1)) bad(id, 'geo should be a point in London')
  if (!link(v.mapsUrl)) bad(id, 'mapsUrl is not an https link')
  if (v.phone && !/^0\d[\d ]{8,11}$/.test(v.phone)) bad(id, `phone "${v.phone}" should be a UK number starting 0`)
  for (const d of DAYS) if (!(d in v.hours) || !span(v.hours[d])) bad(id, `hours for ${d} should be ["HH:MM", "HH:MM"] or null`)
  if (!DAYS.some((d) => v.hours[d])) bad(id, 'closed every day')
  for (const e of v.exceptions) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date) || Number.isNaN(Date.parse(e.date))) bad(id, `exception date "${e.date}" should be YYYY-MM-DD`)
    if (!span(e.hours)) bad(id, `exception on ${e.date}: hours should be ["HH:MM", "HH:MM"] or null`)
    if (!text(e.label)) bad(id, `exception on ${e.date} needs a label`)
  }
  action(`${id} primary action`, v.actions?.primary)
  action(`${id} secondary action`, v.actions?.secondary)
  for (const row of group.board) if (!(row.key in v.board)) bad(id, `board is missing "${row.key}"`)
  if (v.rating && (!/^\d\.\d$/.test(v.rating.score) || !Number.isInteger(v.rating.count) || !link(v.rating.url)))
    bad(id, 'rating needs score like "4.8", a whole count and an https link')
  for (const r of v.reviews) if (!text(r.text) || !text(r.author) || !text(r.source)) bad(id, 'every review needs text, author and source')
  for (const o of v.offers) {
    if (!text(o.when) || !text(o.title) || !text(o.body)) bad(id, `offer "${o.id}" needs when, title and body`)
    if (!['tomato', 'blue', 'paper'].includes(o.tone)) bad(id, `offer "${o.id}": tone must be tomato, blue or paper`)
    if (typeof o.cta === 'object') action(`${id} offer "${o.id}"`, o.cta)
    if (o.page && !v.pages.some((p) => p.path === o.page)) bad(id, `offer "${o.id}" points at ${o.page}, which is not a page of this site`)
  }
  if (v.unlimited) {
    action(`${id} unlimited`, v.unlimited.action)
    if (!v.pages.some((p) => p.path === '/unlimited/')) bad(id, 'has an Unlimited experience but no /unlimited/ page')
  }
  const names = new Set()
  for (const m of v.menu.menus)
    for (const s of m.sections) {
      if (!s.items.length) bad(id, `menu section "${s.title}" is empty`)
      for (const i of s.items) {
        const where = `${id} menu › ${s.title} › ${i.name}`
        if (!text(i.name)) bad(where, 'name is missing')
        if (!price(i.price)) bad(where, `price "${i.price}" should look like 9.95 (several sizes: "7.50 / 9.50 / 28.00")`)
        if (s.sizes && i.price.split(' / ').length !== s.sizes.length)
          bad(where, `has ${i.price.split(' / ').length} prices for ${s.sizes.length} sizes`)
        if (i.description && /\.$/.test(i.description)) bad(where, 'the description should not end with a full stop')
        if (i.photo) photo(where, i.photo)
        if (names.has(s.id + i.name)) bad(where, 'is listed twice in its section')
        names.add(s.id + i.name)
      }
    }
  for (const s of v.menu.sources) if (!link(s.url)) bad(id, `menu source "${s.label}" is not an https link`)
  if (!v.menu.sources.length && !v.menu.sourceNote) bad(id, 'the menu needs sources or a sourceNote')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.menu.checked)) bad(id, 'menu.checked should be YYYY-MM-DD')
  if (v.delivery) {
    v.delivery.links.forEach((l) => action(`${id} delivery`, l))
    for (const b of v.delivery.bundles)
      if (!price(b.price) || !text(b.name) || !text(b.contents)) bad(id, `bundle "${b.name}" needs a name, a price like 42.00 and contents`)
    for (const i of v.delivery.vegan?.items ?? []) if (!price(i.price)) bad(id, `vegan "${i.name}": price "${i.price}"`)
  }
  photo(`${id} photos.hero`, v.photos.hero)
  photo(`${id} photos.door`, v.photos.door)
  v.room.photos.forEach((p) => photo(`${id} room`, p))
  pages(id, v.pages)
}

if (!/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(group.email)) bad('group', 'email does not look like an address')
for (const s of group.socials) if (!link(s.url)) bad('group', `${s.label} is not an https link`)
if (group.dough.steps.length !== 4) bad('group', 'the dough is told in four steps (the scroll sequence is built for four)')
for (const p of group.people) if (p.photo) photo(`group people › ${p.name}`, p.photo)
for (const q of group.press) if (!link(q.url)) bad('group', `press quote by ${q.by} needs an https link`)
pages('group', group.pages)

if (problems.length) {
  console.error(`Content check: ${problems.length} problem${problems.length > 1 ? 's' : ''}\n` + problems.map((p) => '  ✗ ' + p).join('\n'))
  process.exit(1)
}
const items = venues.reduce((n, [, v]) => n + v.menu.menus.reduce((m, x) => m + x.sections.reduce((k, s) => k + s.items.length, 0), 0), 0)
console.log(`Content check: ${venues.length} pizzerias, ${items} menu items, ${Object.keys(photos).length} photos. All good.`)
