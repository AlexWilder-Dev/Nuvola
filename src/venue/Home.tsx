import { m, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Friends, Sign } from '../shared/Brand'
import { GROUP, pounds, VENUE_LIST, type Action, type MenuItem, type Offer } from '../shared/content'
import { Door } from '../shared/Door'
import { Arrow, Out, Phone, Pin } from '../shared/Icons'
import { ActionButton, HoursTable, Rating, StatusLine } from '../shared/parts'
import { Photo } from '../shared/Photo'
import { shown } from '../shared/media'
import { sitePath } from '../shared/sites'
import { useVenue } from './context'
import { Plate } from './Plate'

/** how wide the photo on a pizzeria's first screen is shown */
export const FRONT_SIZES = shown(100, '56vw')

/** The first screen: the sign over the door, the oven or the room, whether it's open, and the two things you can do. */
function Front() {
  const v = useVenue()
  // the photo in the window drifts a little slower than the page, like something seen through glass
  const win = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: win, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])
  return (
    <section className="front" aria-labelledby="front-title">
      <div className="front-sign">
        <div className="wrap">
          <Sign id={v.id} />
        </div>
      </div>
      <div className="front-grid">
        <div className="front-window" ref={win}>
          <m.div className="front-glass" style={{ y }}>
            <Photo name={v.photos.hero} priority sizes={FRONT_SIZES} />
          </m.div>
        </div>
        <div className="front-info">
          <p className="kicker front-kind">{v.kind}</p>
          <h1 id="front-title" className="title front-title">
            <span className="sr-only">Nuvola Pizza, </span>
            {v.name}
          </h1>
          <StatusLine venue={v} className="front-status" />
          <Rating venue={v} />
          <a className="front-address" href={v.mapsUrl} target="_blank" rel="noopener">
            <Pin />
            <span>
              {v.address.line}
              <span className="front-directions">
                Directions<span className="sr-only"> (opens Google Maps in a new tab)</span>
              </span>
            </span>
          </a>
          <div className="front-actions">
            <ActionButton action={v.actions.primary} wide />
            <ActionButton action={v.actions.secondary} variant="line" wide />
          </div>
          <Link className="front-menu link" to="/menu/">
            See the {v.short} menu <Arrow />
          </Link>
        </div>
      </div>
    </section>
  )
}

function offerAction(o: Offer, primary: Action, secondary: Action): Action | undefined {
  if (!o.cta) return undefined
  return o.cta === 'primary' ? primary : o.cta === 'secondary' ? secondary : o.cta
}

const TONE: Record<string, string> = { tomato: 'hot', blue: 'deep', paper: 'soft' }

/** What's on at this pizzeria, each in a block of its own colour: standing offers, the week's special, or how the place works. */
function Now() {
  const v = useVenue()
  if (!v.offers.length && !v.special && !v.how) return null
  return (
    <section className="now" aria-labelledby="now-title">
      <h2 id="now-title" className="sr-only">
        {v.how && !v.offers.length ? v.how.title : `On at Nuvola ${v.short}`}
      </h2>
      {v.how && (
        <article className="ticket sheet sheet--soft">
          <div className="wrap ticket-grid">
            <div>
              <p className="kicker">{v.how.kicker}</p>
              <h3 className="title ticket-title paint">{v.how.title}</h3>
            </div>
            <div className="ticket-body">
              <ol className="ticket-steps">
                {v.how.steps.map((s, i) => (
                  <li key={s}>
                    <span className="ticket-n" aria-hidden="true">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
              <ActionButton action={v.actions.primary} wide />
            </div>
          </div>
        </article>
      )}
      {v.special && (
        <article className="ticket sheet sheet--deep">
          <div className="wrap ticket-grid">
            <div>
              <p className="kicker">{v.special.week ?? 'This week’s special'}</p>
              <h3 className="title ticket-title paint">{v.special.name}</h3>
            </div>
            <div className="ticket-body">
              <p className="ticket-text">{v.special.description}</p>
              {v.special.price && <p className="ticket-price">{pounds(v.special.price)}</p>}
            </div>
          </div>
        </article>
      )}
      {v.offers.map((o) => {
        const action = offerAction(o, v.actions.primary, v.actions.secondary)
        return (
          <article key={o.id} className={`ticket ticket--${o.id} sheet sheet--${TONE[o.tone] ?? 'soft'}`}>
            <div className="wrap ticket-grid">
              <div>
                <p className="kicker">{o.when}</p>
                <h3 className="title ticket-title paint">{o.title}</h3>
              </div>
              <div className="ticket-body">
                <p className="ticket-text">{o.body}</p>
                {o.note && <p className="ticket-note">{o.note}</p>}
                {o.page ? (
                  <Link className="btn btn--wide" to={o.page}>
                    <span>{o.pageLabel ?? 'How it works'}</span>
                    <Arrow />
                  </Link>
                ) : (
                  action && <ActionButton action={action} wide />
                )}
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}

/** The pizzas Nuvola has photographs of, in menu order, to swipe through. */
function Rail() {
  const v = useVenue()
  // the first sections of the food menu are the pizzas
  const pizzas = v.menu.menus[0].sections
    .filter((s) => /pizza/i.test(s.title))
    .flatMap((s) => s.items)
    .filter((i): i is MenuItem & { photo: NonNullable<MenuItem['photo']> } => Boolean(i.photo))
  const [plated, setPlated] = useState<(typeof pizzas)[number] | null>(null)
  // the pizzas turn as the row is swiped, like a peel turning them in the oven
  const rail = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const el = rail.current
    if (!el) return
    let raf = 0
    const turn = () => {
      raf = 0
      el.style.setProperty('--turn', `${el.scrollLeft * 0.25}deg`)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(turn)
    }
    el.addEventListener('scroll', on, { passive: true })
    return () => {
      el.removeEventListener('scroll', on)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  if (pizzas.length < 3) return null
  return (
    <section className="rail-section sheet sheet--deep" aria-labelledby="rail-title">
      <div className="wrap rail-head">
        <div>
          <p className="kicker">From the oven</p>
          <h2 id="rail-title" className="title paint">
            The pizzas
          </h2>
        </div>
        <Link className="rail-all" to="/menu/">
          The whole menu <Arrow />
        </Link>
      </div>
      <ul className="rail" ref={rail} tabIndex={0} aria-label="Pizzas, scroll sideways for more">
        {pizzas.map((p, i) => (
          <li key={p.name} className="rail-card rise" style={{ '--i': Math.min(i, 5) } as React.CSSProperties}>
            <button type="button" className="rail-open" onClick={() => setPlated(p)} aria-haspopup="dialog">
              <Photo name={p.photo} className="rail-photo" sizes={shown(58, '280px')} alt="" />
              <span className="rail-name">{p.name}</span>
              <span className="rail-price">{pounds(p.price)}</span>
            </button>
            {p.description && <p className="rail-desc">{p.description}</p>}
          </li>
        ))}
      </ul>
      <Plate pizza={plated} onClose={() => setPlated(null)} />
    </section>
  )
}

/** The dough in four lines, with the way through to the whole story on the main site. */
function DoughStrip() {
  const d = GROUP.dough
  return (
    <section className="strip sheet sheet--soft" aria-labelledby="strip-title">
      <div className="wrap strip-grid">
        <div className="strip-head">
          <p className="kicker">{d.kicker}</p>
          <p className="strip-hours" aria-hidden="true">
            {d.hours}
          </p>
          <h2 id="strip-title" className="title strip-title paint">
            Hours in the dough
          </h2>
          <a className="strip-more" href={sitePath('hub') + '#dough'}>
            Watch it rise <Arrow />
          </a>
        </div>
        <ol className="strip-steps">
          {d.steps.map((s, i) => (
            <li key={s.short} className="rise" style={{ '--i': i } as React.CSSProperties}>
              <p className="strip-n" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Room() {
  const v = useVenue()
  return (
    <section className="room sheet sheet--paper" aria-labelledby="room-title">
      <div className="room-grid">
        {v.room.photos.length > 0 ? (
          <div className="room-photos">
            {v.room.photos.map((name, i) => (
              <Photo
                key={name}
                name={name}
                className={`room-photo room-photo--${i} rise`}
                sizes={i === 0 ? shown(100, '50vw') : shown(50, '25vw')}
                style={{ '--i': i } as React.CSSProperties}
              />
            ))}
          </div>
        ) : (
          <div className="room-drawing rise">
            <Friends />
          </div>
        )}
        <div className="room-text">
          <p className="kicker">{v.kind}</p>
          <h2 id="room-title" className="title paint">
            {v.room.title}
          </h2>
          {v.room.body.map((p) => (
            <p key={p} className="lede">
              {p}
            </p>
          ))}
          {v.features.length > 0 && (
            <ul className="chips">
              {v.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

function Visit() {
  const v = useVenue()
  return (
    <section className="visit" id="visit" tabIndex={-1} aria-labelledby="visit-title">
      <div className="visit-grid">
        <div className="visit-where sheet sheet--paper">
          <p className="kicker">{v.address.where}</p>
          <h2 id="visit-title" className="title paint">
            Find us
          </h2>
          <address className="visit-address">
            Nuvola Pizza
            <br />
            {v.address.street}
            <br />
            {v.address.locality} {v.address.postcode}
          </address>
          <ul className="visit-directions">
            {v.directions.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <div className="visit-links">
            <a className="btn btn--line" href={v.mapsUrl} target="_blank" rel="noopener">
              <span>
                Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
              </span>
              <Out />
            </a>
            {v.phone && (
              <a className="visit-phone" href={`tel:${v.phone.replace(/\s/g, '')}`}>
                <Phone /> {v.phone}
              </a>
            )}
          </div>
        </div>
        <div className="visit-hours sheet sheet--deep">
          <p className="visit-board-title">Opening hours</p>
          <StatusLine venue={v} className="visit-status" />
          <HoursTable venue={v} />
        </div>
      </div>
    </section>
  )
}

function Said() {
  const v = useVenue()
  if (!v.reviews.length) return null
  return (
    <section className="voices sheet sheet--paper" aria-labelledby="said-title">
      <div className="wrap">
        <div className="voices-head">
          <div>
            <p className="kicker">From the tables</p>
            <h2 id="said-title" className="title paint">
              What people say
            </h2>
          </div>
          <Rating venue={v} />
        </div>
        <ul className="voices-list">
          {v.reviews.map((r, i) => (
            <li key={r.author} className="voice rise" style={{ '--i': i } as React.CSSProperties}>
              <figure>
                <blockquote>“{r.text}”</blockquote>
                <figcaption>
                  {r.author}, {r.source}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Delivery() {
  const v = useVenue()
  const d = v.delivery
  if (!d) return null
  return (
    <section className="delivery sheet sheet--soft" id="delivery" tabIndex={-1} aria-labelledby="delivery-title">
      <div className="wrap delivery-grid">
        <div>
          <p className="kicker">At home</p>
          <h2 id="delivery-title" className="title paint">
            Delivery
          </h2>
          <p className="lede delivery-intro">{d.intro}</p>
          <div className="delivery-links">
            {d.links.map((l, i) => (
              <ActionButton key={l.href} action={l} variant={i ? 'line' : 'solid'} />
            ))}
          </div>
        </div>
        <div className="delivery-lists">
          {d.bundles.length > 0 && (
            <div>
              <h3 className="list-title">Bundles{d.bundlesFrom ? ` on ${d.bundlesFrom}` : ''}</h3>
              <ul className="plain-list">
                {d.bundles.map((b) => (
                  <li key={b.name}>
                    <p>
                      <strong>{b.name}</strong>
                      <span>{pounds(b.price)}</span>
                    </p>
                    <p className="muted">{b.contents}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {d.vegan && (
            <div>
              <h3 className="list-title">{d.vegan.title}</h3>
              {d.vegan.note && <p className="muted list-note">{d.vegan.note}</p>}
              <ul className="plain-list">
                {d.vegan.items.map((it) => (
                  <li key={it.name}>
                    <p>
                      <strong>{it.name}</strong>
                      <span>{pounds(it.price)}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function Others() {
  const v = useVenue()
  return (
    <section className="others" aria-labelledby="others-title">
      <div className="others-head sheet sheet--paper">
        <div className="wrap">
          <p className="kicker">Same dough</p>
          <h2 id="others-title" className="title paint">
            The other Nuvolas
          </h2>
        </div>
      </div>
      <div className="doors doors--two">
        {VENUE_LIST.filter((o) => o.id !== v.id).map((o, i) => (
          <Door key={o.id} venue={o} index={i} sizes={shown(31, '50vw')} />
        ))}
      </div>
    </section>
  )
}

export function Home() {
  return (
    <>
      <Front />
      <Now />
      <Rail />
      <Room />
      <DoughStrip />
      <Said />
      <Visit />
      <Delivery />
      <Others />
    </>
  )
}
