import brand from './brand.json'
import { asset } from './sites'

/* Nuvola's own marks, traced from the shop on Market Row: the NUVOLA lettering
   from the painted fascia, and the cloud from the mural inside. Each is drawn
   once per page (Sprite) and reused wherever it appears. */

export function Sprite() {
  return (
    <svg className="sprite" aria-hidden="true" focusable="false" width="0" height="0">
      <symbol id="nuvola-wordmark" viewBox={brand.wordmark.viewBox}>
        <path fillRule="evenodd" d={brand.wordmark.d} />
      </symbol>
      <symbol id="nuvola-cloud" viewBox={brand.cloud.viewBox}>
        <path className="cloud-outline" fillRule="evenodd" d={brand.cloud.outline} />
        <path className="cloud-fill" fillRule="evenodd" d={brand.cloud.fill} />
      </symbol>
    </svg>
  )
}

const ratio = (viewBox: string) => {
  const [, , w, h] = viewBox.split(' ').map(Number)
  return { w, h }
}

const WORD = ratio(brand.wordmark.viewBox)
const CLOUD = ratio(brand.cloud.viewBox)

/** The NUVOLA lettering, in the current text colour. */
export function Wordmark({ className = '', title }: { className?: string; title?: string }) {
  return (
    <svg className={`wordmark ${className}`} viewBox={`0 0 ${WORD.w} ${WORD.h}`} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <use href="#nuvola-wordmark" width={WORD.w} height={WORD.h} />
    </svg>
  )
}

/** The cloud: cobalt outline, slate fill (both follow --cloud-outline and --cloud-fill). */
export function Cloud({ className = '' }: { className?: string }) {
  return (
    <svg className={`cloud ${className}`} viewBox={`0 0 ${CLOUD.w} ${CLOUD.h}`} aria-hidden="true" focusable="false">
      <use href="#nuvola-cloud" width={CLOUD.w} height={CLOUD.h} />
    </svg>
  )
}

/** The woodcut pizza from under the cloud in the mural. */
export function MuralPizza({ className = '' }: { className?: string }) {
  return <img className={`mural-pizza ${className}`} src={asset('brand/pizza.svg')} alt="" width="864" height="692" loading="lazy" decoding="async" />
}

/** Cloud over pizza, as painted on the wall at Brixton. */
export function Mural({ className = '' }: { className?: string }) {
  return (
    <span className={`mural ${className}`} aria-hidden="true">
      <MuralPizza />
      <Cloud />
    </span>
  )
}
