import brand from './brand.json'
import type { VenueId } from './sites'
import { asset } from './sites'

/* Nuvola's own marks. The NUVOLA lettering is traced from the fascia on Market Row,
   the cloud from the mural inside, and Croydon's NUVOLA PIZZA from the sign over
   unit 38. Each is drawn once per page (Sprite) and reused wherever it appears. */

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
      <symbol id="nuvola-croydon" viewBox={brand.croydonSign.viewBox}>
        <path fillRule="evenodd" d={brand.croydonSign.d} />
      </symbol>
    </svg>
  )
}

const size = (viewBox: string) => {
  const [, , w, h] = viewBox.split(' ').map(Number)
  return { w, h }
}

const WORD = size(brand.wordmark.viewBox)
const CLOUD = size(brand.cloud.viewBox)
const CROYDON = size(brand.croydonSign.viewBox)

/** The NUVOLA lettering from Market Row, in the current text colour. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <svg className={`wordmark ${className}`} viewBox={`0 0 ${WORD.w} ${WORD.h}`} aria-hidden="true" focusable="false">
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

/** Friends sharing a pizza under the clouds: the drawing on the Crystal Palace menus. Takes the current text colour. */
export function Friends({ className = '' }: { className?: string }) {
  return <span className={`friends ${className}`} aria-hidden="true" style={{ '--friends': `url(${asset('brand/friends.svg')})` } as React.CSSProperties} />
}

/**
 * The sign over each door, as it really reads:
 * Brixton's painted NUVOLA · BIGA PIZZA, Croydon's NUVOLA PIZZA between unit numbers 39 and 38,
 * and Crystal Palace's Art Deco BAR PIZZERIA · NUVOLA · BAR PIZZERIA.
 */
export function Sign({ id, className = '' }: { id: VenueId; className?: string }) {
  return (
    <span className={`shopsign shopsign--${id} ${className}`} aria-hidden="true">
      {id === 'brixton' && (
        <>
          <span className="shopsign-main">
            <Wordmark />
          </span>
          <span className="shopsign-side">Biga pizza</span>
        </>
      )}
      {id === 'croydon' && (
        <>
          <span className="shopsign-side">39</span>
          <span className="shopsign-main">
            <svg className="wordmark" viewBox={`0 0 ${CROYDON.w} ${CROYDON.h}`} focusable="false">
              <use href="#nuvola-croydon" width={CROYDON.w} height={CROYDON.h} />
            </svg>
          </span>
          <span className="shopsign-side">38</span>
        </>
      )}
      {id === 'crystal-palace' && (
        <>
          <span className="shopsign-side">Bar Pizzeria</span>
          <span className="shopsign-main">Nuvola</span>
          <span className="shopsign-side">Bar Pizzeria</span>
        </>
      )}
    </span>
  )
}
