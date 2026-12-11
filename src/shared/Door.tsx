import { Sign } from './Brand'
import type { Venue } from './content'
import { Arrow } from './Icons'
import { ActionButton, StatusLine } from './parts'
import { Photo } from './Photo'
import { sitePath } from './sites'

/** The three things that set this pizzeria apart, read off the main site's board. */
export function facts(v: Venue) {
  const b = v.board
  const out: string[] = []
  if (b.order === true) out.push('Order from your phone')
  if (typeof b.halfprice === 'string') out.push(`Half-price pizza ${b.halfprice.toLowerCase()}`)
  if (b.unlimited === true) out.push('Unlimited pizza and drinks')
  if (b.detroit === true) out.push('Detroit-style pizza')
  if (b.bar === true && b.detroit === true) out.push('A bar for cocktails')
  if (out.length < 3 && b.open === 'Every day') out.push('Open every day')
  if (out.length < 3 && b.tables === true) out.push('Tables in the arcade')
  return out.slice(0, 3)
}

/**
 * A door into one pizzeria, as its shopfront: the sign over it in its own lettering,
 * the window, then a block in that place's colour (Brixton's cobalt cloud, Croydon's
 * black unit, Crystal Palace's green tiles) saying whether it's open and what you can do.
 */
export function Door({
  venue,
  usual,
  index = 0,
  sizes,
  eager,
}: {
  venue: Venue
  usual?: boolean
  index?: number
  sizes: string
  eager?: boolean
}) {
  const href = sitePath(venue.id)
  const words = venue.short.split(' ')
  const last = words.pop()
  return (
    <article className={`door door--${venue.id} rise`} style={{ '--i': index } as React.CSSProperties}>
      <div className="door-sign">
        <Sign id={venue.id} />
      </div>
      <Photo name={venue.photos.door} className="door-photo" sizes={sizes} alt="" eager={eager} />
      <div className="door-body">
        <p className="door-kind">
          {venue.tag}
          {usual && <span className="door-usual">Your usual</span>}
        </p>
        <h2 className="door-name">
          <a href={href} className="door-link">
            <span className="sr-only">Nuvola </span>
            {words.join(' ')}
            {words.length ? ' ' : ''}
            <span className="door-last">
              {last}
              <Arrow />
            </span>
          </a>
        </h2>
        <StatusLine venue={venue} />
        <ul className="door-facts">
          {facts(venue).map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="door-actions">
          {[venue.actions.primary, venue.actions.secondary].map((a, i) => (
            <ActionButton key={a.href} action={a} small short variant={i ? 'line' : 'solid'}>
              {/* a phone has room for the short word; wider screens say it in full */}
              <span className="door-short">{a.short}</span>
              <span className="door-long">{a.label}</span>
              <span className="sr-only"> at Nuvola {venue.short}</span>
            </ActionButton>
          ))}
        </div>
      </div>
    </article>
  )
}
