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

/** The same choice as an early fetch, for the photo that fills a first screen. */
export function preload(name: PhotoName, sizes: string) {
  return { srcset: srcSet(name, 'avif'), sizes }
}
