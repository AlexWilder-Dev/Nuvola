import { Wordmark } from './Brand'
import type { Venue } from './content'
import { Arrow } from './Icons'
import { ActionButton, StatusLine } from './parts'
import { Photo } from './Photo'
import { sitePath } from './sites'

/** A door into one pizzeria: its own sign, a photo of the place, whether it's open, and what you can do there now. */
export function Door({ venue, usual, index = 0, sizes = '(max-width: 899px) 30vw, 30vw' }: { venue: Venue; usual?: boolean; index?: number; sizes?: string }) {
  const href = sitePath(venue.id)
  return (
    <article className={`door door--${venue.id} rise`} style={{ '--i': index } as React.CSSProperties}>
      <div className="door-sign" aria-hidden="true">
        {venue.id === 'croydon' && <span className="door-no">39</span>}
        <Wordmark />
        {venue.id === 'croydon' && <span className="door-no">38</span>}
      </div>
      <Photo name={venue.photos.door} className="door-photo" sizes={sizes} alt="" eager={index === 0} />
      <div className="door-body">
        <p className="door-kind caps">
          {venue.kind}
          {usual && <span className="door-usual">Your usual</span>}
        </p>
        <h2 className="door-name display">
          <a href={href} className="door-link">
            {venue.name}
            <Arrow />
          </a>
        </h2>
        <StatusLine venue={venue} />
        <p className="door-line">{venue.door}</p>
        <div className="door-actions">
          <ActionButton action={venue.actions.primary} small short>
            {venue.actions.primary.label}
          </ActionButton>
          <ActionButton action={venue.actions.secondary} small short variant="line">
            {venue.actions.secondary.label}
          </ActionButton>
        </div>
      </div>
    </article>
  )
}
