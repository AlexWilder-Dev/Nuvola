import manifest from './media-manifest.json'
import { BASE } from './sites'

export type PhotoName = keyof typeof manifest

interface Made {
  w: number
  h: number
  widths: number[]
  tone: string
}

export const media = manifest as Record<PhotoName, Made>

export type Format = 'avif' | 'webp'

export function src(name: PhotoName, w?: number, format: Format = 'webp') {
  const widths = media[name].widths
  return `${BASE}media/${name}-${w ?? widths[widths.length - 1]}.${format}`
}

/** Each file with the width it really is (an original narrower than 1440 is never enlarged). */
export function srcSet(name: PhotoName, format: Format = 'webp', max = Infinity) {
  const m = media[name]
  const seen = new Set<number>()
  return m.widths
    .filter((w) => w <= max)
    .flatMap((w) => {
      const actual = Math.min(w, m.w)
      if (seen.has(actual)) return []
      seen.add(actual)
      return [`${src(name, w, format)} ${actual}w`]
    })
    .join(', ')
}

/**
 * How wide a photo is shown, as the browser's `sizes`: `phone` is its share of a phone's
 * width (in vw, or any CSS length), `wide` its width on larger screens. Phones with very
 * dense screens are told two-thirds of that: as sharp as the eye can tell on a photo, and
 * around half the download.
 */
export function shown(phone: number | string, wide: string) {
  const [dense, usual] =
    typeof phone === 'number' ? [`${Math.round(phone * 0.66)}vw`, `${phone}vw`] : [`calc((${phone}) * 0.66)`, `calc(${phone})`]
  return `(max-width: 899px) and (min-resolution: 2.5dppx) ${dense}, (max-width: 899px) ${usual}, ${wide}`
}

/** The same choice as an early fetch, for the photo that fills a first screen. */
export function preload(name: PhotoName, sizes: string) {
  return { srcset: srcSet(name, 'avif'), sizes }
}
