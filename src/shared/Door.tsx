import { Sign } from './Brand'
import type { Venue } from './content'
import { Arrow } from './Icons'
import { ActionButton, StatusLine } from './parts'
import { Photo } from './Photo'
import { sitePath } from './sites'

/** A door into one pizzeria: its own sign, a photo of the place, whether it's open, and what you can do there now. */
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
        <p className="door-kind caps">
          {venue.tag}
          {usual && <span className="door-usual">Your usual</span>}
        </p>
        <h2 className="door-name display">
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
        <p className="door-line">{venue.door}</p>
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
