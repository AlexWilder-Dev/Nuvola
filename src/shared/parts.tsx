import type { ReactNode } from 'react'
import { useLive, useNow } from './clock'
import type { Action, Venue } from './content'
import { Clock, Out, Star } from './Icons'
import { clock, coming, DAYS, rows, shortDate, status, summary } from './time'

/** Open or closed right now; until the page knows the time, the week in a line. */
export function useStatus(v: Venue) {
  const live = useLive()
  const now = useNow()
  return live ? status(v.hours, v.exceptions, now) : null
}

export function StatusLine({ venue, className = '' }: { venue: Venue; className?: string }) {
  const s = useStatus(venue)
  return (
    <p className={`status ${s ? (s.open ? 'is-open' : 'is-closed') : ''} ${className}`}>
      <span className="status-dot" aria-hidden="true" />
      {s ? (
        <span>
          <strong>{s.word}</strong>
          {s.detail && <span className="status-detail"> · {s.detail}</span>}
        </span>
      ) : (
        <span>{summary(venue.hours)}</span>
      )}
    </p>
  )
}

/** A button that hands over to where the booking or order really happens. */
export function ActionButton({
  action,
  variant = 'solid',
  small,
  wide,
  short,
  children,
}: {
  action: Action
  variant?: 'solid' | 'line'
  small?: boolean
  wide?: boolean
  short?: boolean
  children?: ReactNode
}) {
  return (
    <a
      className={`btn ${variant === 'line' ? 'btn--line' : ''} ${small ? 'btn--small' : ''} ${wide ? 'btn--wide' : ''}`}
      href={action.href}
      target="_blank"
      rel="noopener"
    >
      <span>
        {children ?? (short ? action.short : action.label)}
        {!short && !small && <small>{action.via}</small>}
        <span className="sr-only"> (opens {action.via} in a new tab)</span>
      </span>
      <Out />
    </a>
  )
}

export function Rating({ venue, className = '' }: { venue: Venue; className?: string }) {
  const r = venue.rating
  if (!r) return null
  return (
    <a className={`rating ${className}`} href={r.url} target="_blank" rel="noopener">
      <Star />
      <span>
        <strong>{r.score}</strong> on Google <span className="rating-count">· {r.count} reviews</span>
        <span className="sr-only"> (opens Google Maps in a new tab)</span>
      </span>
    </a>
  )
}

/** The week's hours, today's row marked once the page knows the day, with any dated changes underneath. */
export function HoursTable({ venue }: { venue: Venue }) {
  const live = useLive()
  const now = useNow()
  const today = live ? DAYS[now.day] : null
  const changes = coming(venue.exceptions, now)
  return (
    <div className="hours">
      <p className="hours-head">
        <Clock /> Opening hours
      </p>
      <table>
        <tbody>
          {rows(venue.hours).map((r) => (
            <tr key={r.days} className={today && r.includes.includes(today) ? 'is-today' : ''}>
              <th scope="row">
                {r.days}
                {today && r.includes.includes(today) && <span className="hours-today"> · today</span>}
              </th>
              <td>{r.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {changes.length > 0 && (
        <div className="hours-changes">
          <p className="caps">Coming up</p>
          <ul>
            {changes.map((e) => (
              <li key={e.date}>
                <span>
                  {shortDate(e.date)} <span className="muted">· {e.label}</span>
                </span>
                <span>{e.hours ? `${clock(e.hours[0])} – ${clock(e.hours[1])}` : 'Closed'}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {venue.hoursNote && <p className="hours-note muted">{venue.hoursNote}</p>}
    </div>
  )
}
