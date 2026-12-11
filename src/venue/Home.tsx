import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Friends, Mural, Sign } from '../shared/Brand'
import { GROUP, pounds, VENUE_LIST, type Action, type MenuItem, type Offer } from '../shared/content'
import { Stamp } from '../shared/Door'
import { Arrow, Phone } from '../shared/Icons'
import { shown } from '../shared/media'
import { ActionButton, HoursTable, Rating, StatusLine } from '../shared/parts'
import { Photo } from '../shared/Photo'
import { sitePath } from '../shared/sites'
import { useVenue } from './context'
import { Plate } from './Plate'

/** how wide the photo on a pizzeria's first screen is shown */
export const FRONT_SIZES = shown('100vw - 48px', '880px')

/** The top of the card: the sign as it reads over the door, whether it's open, the two things to do, and the place. */
function Letterhead() {
  const v = useVenue()
  return (
    <header className="letterhead" aria-labelledby="front-title">
      <div className="wrap">
        <div className="letterhead-sign">
          <Sign id={v.id} />
        </div>
        <p className="letterhead-kind">{v.kind}</p>
        <h1 id="front-title" className="letterhead-name display">
          <span className="sr-only">Nuvola Pizza, </span>
          {v.name}
        </h1>
        <p className="letterhead-address">
          {v.address.line} ·{' '}
          <a href={v.mapsUrl} target="_blank" rel="noopener">
            Directions<span className="sr-only"> (opens Google Maps in a new tab)</span>
          </a>
        </p>
        <Stamp venue={v} />
        <div className="letterhead-actions">
          <ActionButton action={v.actions.primary} />
          <ActionButton action={v.actions.secondary} variant="line" />
        </div>
        <div className="letterhead-print print">
          <Photo name={v.photos.hero} priority sizes={FRONT_SIZES} />
        </div>
      </div>
    </header>
  )
}

type Pizza = MenuItem & { photo: NonNullable<MenuItem['photo']> }

/** A few pizzas, set as they are on the printed menu, each opening on its plate. */
function FromTheMenu() {
  const v = useVenue()
  const pizzas = v.menu.menus[0].sections
    .filter((s) => /pizza/i.test(s.title))
    .flatMap((s) => s.items)
    .slice(0, 6)
  const [plated, setPlated] = useState<Pizza | null>(null)
  return (
    <section className="section" aria-labelledby="menu-title">
      <div className="wrap measure">
        <h2 id="menu-title" className="label">
          From the menu
        </h2>
        <ul className="dishes">
          {pizzas.map((p) => {
            const inner = (
              <>
                {p.photo && <Photo name={p.photo} className="dish-photo" sizes="72px" alt="" />}
                <span className="dish-line">
                  <span className="dish-name">{p.name}</span>
                  <span className="dish-dots" aria-hidden="true" />
                  <span className="dish-price">{pounds(p.price)}</span>
                </span>
                {p.description && <span className="dish-desc">{p.description}</span>}
              </>
            )
            return (
              <li key={p.name}>
                {p.photo ? (
                  <button type="button" className="dish" onClick={() => setPlated(p as Pizza)} aria-haspopup="dialog">
                    {inner}
                  </button>
                ) : (
                  <div className="dish">{inner}</div>
                )}
              </li>
            )
          })}
        </ul>
        <p className="more">
          <Link to="/menu/">
            The whole {v.short} menu <Arrow />
          </Link>
        </p>
      </div>
      <Plate pizza={plated} onClose={() => setPlated(null)} />
    </section>
  )
}

function offerAction(o: Offer, primary: Action, secondary: Action): Action | undefined {
  if (!o.cta) return undefined
  return o.cta === 'primary' ? primary : o.cta === 'secondary' ? secondary : o.cta
}

/** What's on, as coupons along a perforated edge; at Croydon, how ordering works. */
function Coupons() {
  const v = useVenue()
  if (!v.offers.length && !v.special && !v.how) return null
  return (
    <section className="section coupons-section" aria-labelledby="on-title">
      <div className="wrap">
        <h2 id="on-title" className="label">
          {v.how && !v.offers.length ? v.how.title : 'On at Nuvola ' + v.short}
        </h2>
        <div className="coupons">
          {v.how && (
            <article className="coupon">
              <p className="coupon-when">{v.how.kicker}</p>
              <ol className="coupon-steps">
                {v.how.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <ActionButton action={v.actions.primary} small />
            </article>
          )}
          {v.special && (
            <article className="coupon">
              <p className="coupon-when">{v.special.week ?? 'This week’s special'}</p>
              <h3 className="coupon-title display">{v.special.name}</h3>
              <p>{v.special.description}</p>
              {v.special.price && <p className="coupon-price">{pounds(v.special.price)}</p>}
            </article>
          )}
          {v.offers.map((o) => {
            const action = offerAction(o, v.actions.primary, v.actions.secondary)
            return (
              <article key={o.id} className={`coupon coupon--${o.tone}`}>
                <p className="coupon-when">{o.when}</p>
                <h3 className="coupon-title display">{o.title}</h3>
                <p>{o.body}</p>
                {o.note && <p className="coupon-note">{o.note}</p>}
                {o.page ? (
                  <Link className="coupon-link" to={o.page}>
                    {o.pageLabel ?? 'How it works'} <Arrow />
                  </Link>
                ) : (
                  action && (
                    <a className="coupon-link" href={action.href} target="_blank" rel="noopener">
                      {action.label.includes(action.via) ? action.label : `${action.label} on ${action.via}`}
                      <span className="sr-only"> (opens in a new tab)</span> <Arrow />
                    </a>
                  )
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/** One thing a guest said, and the score. */
function Said() {
  const v = useVenue()
  const r = v.reviews[0]
  if (!r) return null
  return (
    <figure className="said wrap measure">
      <blockquote className="display">“{r.text}”</blockquote>
      <figcaption>
        {r.author}, {r.source}
      </figcaption>
      <Rating venue={v} />
    </figure>
  )
}

/** The place: a photo or the drawing from the menus, a few lines, what to know. */
function Room() {
  const v = useVenue()
  const photo = v.room.photos[0]
  return (
    <section className="section room" aria-labelledby="room-title">
      <div className="wrap room-grid">
        {photo ? (
          <div className="room-print print">
            <Photo name={photo} sizes={shown(100, '520px')} />
          </div>
        ) : (
          <Friends className="room-drawing" />
        )}
        <div className="room-text">
          <p className="label label--start">{v.kind}</p>
          <h2 id="room-title" className="section-title display">
            {v.room.title}
          </h2>
          {v.room.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {v.features.length > 0 && <p className="room-features">{v.features.join(' · ')}</p>}
        </div>
      </div>
    </section>
  )
}

function Visit() {
  const v = useVenue()
  return (
    <section className="section visit" id="visit" tabIndex={-1} aria-labelledby="visit-title">
      <div className="wrap">
        <h2 id="visit-title" className="label">
          Find us
        </h2>
        <div className="visit-grid">
          <div className="visit-where">
            <address className="visit-address display">
              {v.address.street}
              <br />
              {v.address.locality} {v.address.postcode}
            </address>
            <ul className="visit-directions">
              {v.directions.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="visit-links">
              <a href={v.mapsUrl} target="_blank" rel="noopener">
                Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
              </a>
              {v.phone && (
                <a className="visit-phone" href={`tel:${v.phone.replace(/\s/g, '')}`}>
                  <Phone /> {v.phone}
                </a>
              )}
            </p>
          </div>
          <div className="visit-hours">
            <StatusLine venue={v} className="visit-status" />
            <HoursTable venue={v} />
          </div>
        </div>
      </div>
    </section>
  )
}

function Delivery() {
  const v = useVenue()
  const d = v.delivery
  if (!d) return null
  return (
    <section className="section delivery" id="delivery" tabIndex={-1} aria-labelledby="delivery-title">
      <div className="wrap measure">
        <h2 id="delivery-title" className="label">
          At home
        </h2>
        <p className="delivery-intro">{d.intro}</p>
        <div className="delivery-links">
          {d.links.map((l, i) => (
            <ActionButton key={l.href} action={l} variant={i ? 'line' : 'solid'} />
          ))}
        </div>
        {d.bundles.length > 0 && (
          <>
            <h3 className="delivery-list-title">Bundles{d.bundlesFrom ? ` on ${d.bundlesFrom}` : ''}</h3>
            <ul className="dishes dishes--plain">
              {d.bundles.map((b) => (
                <li key={b.name}>
                  <div className="dish">
                    <span className="dish-line">
                      <span className="dish-name">{b.name}</span>
                      <span className="dish-dots" aria-hidden="true" />
                      <span className="dish-price">{pounds(b.price)}</span>
                    </span>
                    <span className="dish-desc">{b.contents}</span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}

/** The dough, in a line, and the way to the whole story on the main site. */
function Dough() {
  const d = GROUP.dough
  return (
    <section className="section dough-note" aria-labelledby="dough-title">
      <div className="wrap measure">
        <Mural className="dough-mural" />
        <h2 id="dough-title" className="section-title display">
          About sixty hours in the dough
        </h2>
        <p>{d.steps[1].body}</p>
        <p className="more">
          <a href={sitePath('hub') + '#dough'}>
            How Nuvola’s dough is made <Arrow />
          </a>
        </p>
      </div>
    </section>
  )
}

function Others() {
  const v = useVenue()
  return (
    <section className="section others" aria-labelledby="others-title">
      <div className="wrap measure">
        <h2 id="others-title" className="label">
          Also Nuvola
        </h2>
        <ul className="others-list">
          {VENUE_LIST.filter((o) => o.id !== v.id).map((o) => (
            <li key={o.id}>
              <a className="others-name display" href={sitePath(o.id)}>
                {o.name} <Arrow />
              </a>
              <p className="others-where">{o.address.line}</p>
              <StatusLine venue={o} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Home() {
  return (
    <>
      <Letterhead />
      <FromTheMenu />
      <Coupons />
      <Said />
      <Room />
      <Visit />
      <Delivery />
      <Dough />
      <Others />
    </>
  )
}
