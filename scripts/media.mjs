// Makes each photo's web files from the originals in research/photos:
// AVIF and WebP at 360, 540, 720, 960 and 1440px wide (never wider than the original),
// named by what the photo shows, with the camera's metadata left out.
// Records each photo's size and main colour in src/shared/media-manifest.json.
//
//   npm run media            make the photos that are missing
//   npm run media -- --all   make every photo again

import sharp from 'sharp'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const SRC = 'research/photos'
const OUT = 'public/media'
const MANIFEST = 'src/shared/media-manifest.json'
const WIDTHS = [360, 540, 720, 960, 1440]
const all = process.argv.includes('--all')

// [original, name, { crop: [left, top, width, height] as fractions of the original, max: widest file to make }]
const PHOTOS = JSON.parse(readFileSync('scripts/photos.json', 'utf8'))

mkdirSync(OUT, { recursive: true })
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}
const next = {}

for (const [file, name, opts = {}] of PHOTOS) {
  const from = path.join(SRC, file)
  if (!existsSync(from)) throw new Error(`${from} is missing`)
  let img = sharp(from).rotate()
  if (opts.crop) {
    const { width, height } = await sharp(await img.toBuffer()).metadata()
    const [l, t, w, h] = opts.crop
    img = sharp(await img.toBuffer()).extract({
      left: Math.round(l * width),
      top: Math.round(t * height),
      width: Math.round(w * width),
      height: Math.round(h * height),
    })
  }
  const buf = await img.toBuffer()
  const meta = await sharp(buf).metadata()
  // `max`: the widest file worth making, for a photo that is only ever shown small
  const widths = WIDTHS.filter((w, i) => w <= (opts.max ?? Infinity) && (w <= meta.width || i === 0 || WIDTHS[i - 1] < meta.width))
  const same = !all && manifest[name]?.from === file + JSON.stringify(opts)
  const made = (w) => same && existsSync(path.join(OUT, `${name}-${w}.avif`)) && existsSync(path.join(OUT, `${name}-${w}.webp`))
  if (widths.every(made) && manifest[name].widths.join() === widths.join()) {
    next[name] = manifest[name]
    continue
  }
  for (const w of widths) {
    if (made(w)) continue
    const size = { width: Math.min(w, meta.width), withoutEnlargement: true }
    await sharp(buf)
      .resize(size)
      .webp({ quality: 74, effort: 6 })
      .toFile(path.join(OUT, `${name}-${w}.webp`))
    await sharp(buf)
      .resize(size)
      .avif({ quality: 52, effort: 5 })
      .toFile(path.join(OUT, `${name}-${w}.avif`))
  }
  const { dominant } = await sharp(buf).stats()
  next[name] = {
    w: meta.width,
    h: meta.height,
    widths,
    tone: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
    from: file + JSON.stringify(opts),
  }
  console.log('photo', name, `${meta.width}×${meta.height}`, widths.join('/'))
}

writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + '\n')
console.log(Object.keys(next).length, 'photos in', MANIFEST)
