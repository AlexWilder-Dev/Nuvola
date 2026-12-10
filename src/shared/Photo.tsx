import type { CSSProperties } from 'react'
import { ALT } from './alt'
import { media, src, srcSet, type PhotoName } from './media'

interface Props {
  name: PhotoName
  /** how wide it is shown, as the browser's `sizes` */
  sizes?: string
  className?: string
  /** fetched with the page rather than when it nears the screen */
  eager?: boolean
  /** the photo that fills the first screen: fetched before anything else */
  priority?: boolean
  /** leave empty ("") for a photo that only decorates */
  alt?: string
  position?: string
  style?: CSSProperties
}

/** A photo as AVIF where the browser shows it and WebP otherwise, sized for the screen. */
export function Photo({ name, sizes = '(max-width: 760px) 100vw, 50vw', className = '', eager, priority, alt, position, style }: Props) {
  const m = media[name]
  return (
    <picture className={`photo ${className}`} style={{ '--tone': m.tone, ...style } as CSSProperties}>
      <source type="image/avif" srcSet={srcSet(name, 'avif')} sizes={sizes} />
      <img
        src={src(name)}
        srcSet={srcSet(name, 'webp')}
        sizes={sizes}
        width={m.w}
        height={m.h}
        alt={alt ?? ALT[name]}
        loading={eager || priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'auto' : 'async'}
        style={position ? { objectPosition: position } : undefined}
      />
    </picture>
  )
}
