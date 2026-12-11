// Draws the lettering on the Crystal Palace fascia (NUVOLA between BAR PIZZERIA and
// BAR PIZZERIA) as outlines in src/shared/brand.json, so no page has to fetch a
// typeface for one sign. The face is Limelight, the nearest free one to the Art Deco
// capitals on Church Road; the letters there stand taller and closer, hence `squeeze`.
//
//   npm run sign

import opentype from 'opentype.js'
import { readFileSync, writeFileSync } from 'node:fs'

const FILE = 'src/shared/brand.json'
const font = opentype.parse(readFileSync('node_modules/@fontsource/limelight/files/limelight-latin-400-normal.woff').buffer)
const SIZE = 1000

function lettering(str, tracking, squeeze = 1) {
  let x = 0
  const parts = []
  let box = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity }
  for (const ch of str) {
    const g = font.charToGlyph(ch)
    const p = g.getPath(x, 0, SIZE)
    for (const c of p.commands) for (const k of ['x', 'x1', 'x2']) if (k in c) c[k] *= squeeze
    const b = p.getBoundingBox()
    if (b.x2 > b.x1)
      box = { x1: Math.min(box.x1, b.x1), y1: Math.min(box.y1, b.y1), x2: Math.max(box.x2, b.x2), y2: Math.max(box.y2, b.y2) }
    parts.push(
      p.commands
        .map(
          (c) =>
            c.type +
            ['x1', 'y1', 'x2', 'y2', 'x', 'y']
              .filter((k) => k in c)
              .map((k) => Math.round(c[k]))
              .join(' '),
        )
        .join(''),
    )
    x += (g.advanceWidth / font.unitsPerEm) * SIZE + tracking * SIZE
  }
  const r = Math.round
  return { viewBox: [r(box.x1), r(box.y1), r(box.x2 - box.x1), r(box.y2 - box.y1)].join(' '), d: parts.join('') }
}

const brand = JSON.parse(readFileSync(FILE, 'utf8'))
brand.palaceSign = lettering('NUVOLA', 0.05, 0.86)
brand.palaceSide = lettering('BAR PIZZERIA', 0.13)
writeFileSync(FILE, JSON.stringify(brand, null, 2) + '\n')
for (const k of ['palaceSign', 'palaceSide']) console.log(k, brand[k].viewBox, (brand[k].d.length / 1024).toFixed(1) + 'kB')
