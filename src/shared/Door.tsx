import type { Venue } from './content'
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
  if (b.bar === true && b.detroit === true) out.push('Cocktail bar')
  if (out.length < 3 && b.open === 'Every day') out.push('Open every day')
  return out.slice(0, 3)
}

/** Whether it's open, inked on like a stamp. */
export function Stamp({ venue }: { venue: Venue }) {
  return <StatusLine venue={venue} className="stamp" />
}

/**
 * One pizzeria, as a listing on the printed page: a photo pasted in, its name,
 * where it is, whether it's open, what's special there, and the two things to do.
 */
export function Door({
  venue,
  usual,
  sizes,
  eager,
  level = 3,
}: {
  venue: Venue
  usual?: boolean
  sizes: string
  eager?: boolean
  level?: 2 | 3
}) {
  const href = sitePath(venue.id)
  const H = level === 2 ? 'h2' : 'h3'
  return (
    <article className={`door door--${venue.id}`}>
      <a className="door-print print" href={href} tabIndex={-1} aria-hidden="true">
        <Photo name={venue.photos.door} sizes={sizes} alt="" eager={eager} />
      </a>
      <div className="door-text">
        <p className="door-area">
          {venue.tag}
          {usual && <span className="door-usual">Your usual</span>}
        </p>
        <H className="door-name display">
          <a href={href}>
            <span className="sr-only">Nuvola </span>
            {venue.name}
          </a>
        </H>
        <p className="door-address">{venue.address.line}</p>
        <Stamp venue={venue} />
        <p className="door-facts">{facts(venue).join(' · ')}</p>
        <div className="door-actions">
          {[venue.actions.primary, venue.actions.secondary].map((a, i) => (
            <ActionButton key={a.href} action={a} small variant={i ? 'line' : 'solid'}>
              {a.label}
              <span className="sr-only"> at Nuvola {venue.short}</span>
            </ActionButton>
          ))}
        </div>
      </div>
    </article>
  )
}
