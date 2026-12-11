// Makes the link-preview images in public/og (1200×630 JPG, one for the main site and
// one for each pizzeria) and the icons, from Nuvola's own photos and marks.
//
//   npm run og

import sharp from 'sharp'
import opentype from 'opentype.js'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'

const W = 1200
const H = 630
const PHOTO_W = 590
const brand = JSON.parse(readFileSync('src/shared/brand.json', 'utf8'))
const font = (f) => opentype.parse(readFileSync(f).buffer)
const bold = font('node_modules/@fontsource/figtree/files/figtree-latin-700-normal.woff')
const medium = font('node_modules/@fontsource/figtree/files/figtree-latin-500-normal.woff')
const deco = font('node_modules/@fontsource/limelight/files/limelight-latin-400-normal.woff')

// Text as outlines, so the picture never depends on the fonts installed where it is made.
function text(f, str, x, y, size, fill, tracking = 0, anchor = 'start') {
  const width = [...str].reduce((w, ch) => w + (f.charToGlyph(ch).advanceWidth / f.unitsPerEm) * size + tracking, -tracking)
  let cursor = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
  let d = ''
  for (const ch of str) {
    const g = f.charToGlyph(ch)
    d += g.getPath(cursor, y, size).toPathData(2)
    cursor += (g.advanceWidth / f.unitsPerEm) * size + tracking
  }
  return `<path fill="${fill}" d="${d}"/>`
}

const mark = (m, x, y, w, body) => {
  const [, , vw, vh] = m.viewBox.split(' ').map(Number)
  return { svg: `<svg x="${x}" y="${y}" width="${w}" height="${(vh / vw) * w}" viewBox="${m.viewBox}">${body}</svg>`, h: (vh / vw) * w }
}
const cloud = (x, y, w, outline = '#0d4a8b', fill = '#5b7fa3') =>
  mark(
    brand.cloud,
    x,
    y,
    w,
    `<path fill="${outline}" fill-rule="evenodd" d="${brand.cloud.outline}"/><path fill="${fill}" fill-rule="evenodd" d="${brand.cloud.fill}"/>`,
  )
const wordmark = (x, y, w, fill) => mark(brand.wordmark, x, y, w, `<path fill="${fill}" fill-rule="evenodd" d="${brand.wordmark.d}"/>`)
const croydonSign = (x, y, w, fill) =>
  mark(brand.croydonSign, x, y, w, `<path fill="${fill}" fill-rule="evenodd" d="${brand.croydonSign.d}"/>`)

const L = 64
const PANEL = W - PHOTO_W
const CARDS = {
  nuvola: {
    photo: ['site-hero-image.jpg', { left: 0, top: 250, width: 1200, height: 1200 }],
    bg: '#f3f0e8',
    panel: () => {
      const c = cloud(L, 58, 150)
      const w = wordmark(L - 6, 82 + c.h, 474, '#4a8fc4')
      return (
        c.svg +
        w.svg +
        text(bold, 'BIGA PIZZA', L, 82 + c.h + w.h + 54, 30, '#0d4a8b', 7) +
        `<rect x="${L}" y="${H - 156}" width="${PANEL - L * 2}" height="2" fill="#15263a" opacity="0.18"/>` +
        text(medium, 'Brixton Village · Boxpark Croydon', L, H - 104, 27, '#15263a') +
        text(medium, 'Crystal Palace', L, H - 66, 27, '#15263a')
      )
    },
  },
  brixton: {
    photo: ['site-hero-image.jpg', { left: 0, top: 250, width: 1200, height: 1200 }],
    bg: '#f3f0e8',
    panel: () => {
      const w = wordmark(L - 6, 92, 474, '#4a8fc4')
      return (
        w.svg +
        text(bold, 'BIGA PIZZA', PANEL - L, 92 + w.h + 46, 24, '#2a6aa0', 7, 'end') +
        text(bold, 'Brixton Village', L, 352, 62, '#0d4a8b', -1) +
        `<rect x="${L}" y="${H - 156}" width="${PANEL - L * 2}" height="2" fill="#15263a" opacity="0.18"/>` +
        text(medium, '4 Market Row, London SW9 8LD', L, H - 104, 27, '#15263a') +
        text(medium, 'Book a table · Order delivery', L, H - 66, 27, '#15263a')
      )
    },
  },
  croydon: {
    photo: ['site-02-new.jpg', { left: 0, top: 1200, width: 3024, height: 2832 }],
    bg: '#000000',
    panel: () => {
      const s = croydonSign(L + 66, 104, PANEL - L * 2 - 132, '#ffffff')
      return (
        text(bold, '39', L, 104 + s.h * 0.86, 36, '#ffffff') +
        s.svg +
        text(bold, '38', PANEL - L, 104 + s.h * 0.86, 36, '#ffffff', 0, 'end') +
        text(bold, 'Boxpark Croydon', L, 352, 60, '#3db5f5', -1.5) +
        `<rect x="${L}" y="${H - 156}" width="${PANEL - L * 2}" height="2" fill="#ffffff" opacity="0.25"/>` +
        text(medium, 'Unit 38, 99 George Street, CR0 1LD', L, H - 104, 27, '#f1f3f6') +
        text(medium, 'Order at your table', L, H - 66, 27, '#f1f3f6')
      )
    },
  },
  'crystal-palace': {
    photo: ['google-owner-crystal-palace-oven-margherita.jpg', { left: 0, top: 560, width: 3024, height: 3230 }],
    bg: '#f8efd6',
    panel: () =>
      `<rect width="${PANEL}" height="12" fill="#12382b"/><rect y="${H - 12}" width="${PANEL}" height="12" fill="#12382b"/>` +
      text(deco, 'NUVOLA', PANEL / 2, 196, 118, '#27357e', 4, 'middle') +
      text(deco, 'BAR  PIZZERIA', PANEL / 2, 250, 30, '#27357e', 5, 'middle') +
      text(bold, 'Crystal Palace', L, 372, 62, '#27357e', -1) +
      `<rect x="${L}" y="${H - 156}" width="${PANEL - L * 2}" height="2" fill="#1b2440" opacity="0.2"/>` +
      text(medium, '3–6 Church Road, London SE19 2TF', L, H - 104, 27, '#1b2440') +
      text(medium, 'Book a table · Order delivery', L, H - 66, 27, '#1b2440'),
  },
}

mkdirSync('public/og', { recursive: true })
for (const [name, card] of Object.entries(CARDS)) {
  const [file, box] = card.photo
  const photo = await sharp('research/photos/' + file)
    .rotate()
    .extract(box)
    .resize(PHOTO_W, H, { fit: 'cover', position: 'centre' })
    .toBuffer()
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${PANEL}" height="${H}" fill="${card.bg}"/>${card.panel()}</svg>`
  const out = `public/og/${name}.jpg`
  await sharp({ create: { width: W, height: H, channels: 3, background: card.bg } })
    .composite([
      { input: photo, left: PANEL, top: 0 },
      { input: Buffer.from(overlay), left: 0, top: 0 },
    ])
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(out)
  const meta = await sharp(out).metadata()
  const kb = Math.round(statSync(out).size / 1024)
  if (meta.width !== W || meta.height !== H || kb > 300) throw new Error(`${out} should be ${W}×${H} and under 300KB`)
  console.log(out, `${meta.width}×${meta.height}`, kb + 'KB')
}

// Icons: the cloud from the mural, on the fascia's cream.
const icon = (size, pad, bg, round = 0) => {
  const c = cloud(pad, 0, size - pad * 2)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${bg ? `<rect width="${size}" height="${size}" rx="${round}" fill="${bg}"/>` : ''}${c.svg.replace('y="0"', `y="${(size - c.h) / 2}"`)}</svg>`
}
await sharp(Buffer.from(icon(32, 1, null)))
  .png()
  .toFile('public/favicon-32.png')
await sharp(Buffer.from(icon(180, 22, '#f3f0e8')))
  .png()
  .toFile('public/apple-touch-icon.png')
await sharp(Buffer.from(icon(192, 26, '#f3f0e8')))
  .png()
  .toFile('public/icon-192.png')
await sharp(Buffer.from(icon(512, 70, '#f3f0e8')))
  .png()
  .toFile('public/icon-512.png')
writeFileSync(
  'public/site.webmanifest',
  JSON.stringify(
    {
      name: 'Nuvola Pizza',
      short_name: 'Nuvola',
      description: 'Biga pizza in Brixton, Croydon and Crystal Palace.',
      start_url: './',
      display: 'browser',
      background_color: '#f3f0e8',
      theme_color: '#f3f0e8',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  ) + '\n',
)
console.log('icons and manifest written')
