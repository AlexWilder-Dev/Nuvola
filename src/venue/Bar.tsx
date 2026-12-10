import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Cloud, Wordmark } from '../shared/Brand'
import { VENUE_LIST } from '../shared/content'
import { Chevron } from '../shared/Icons'
import { ActionButton, StatusLine } from '../shared/parts'
import { sitePath } from '../shared/sites'
import { useVenue } from './context'

/** The bar across the top of a pizzeria's site: the way back to the main site, which Nuvola this is (and the others), its pages, and the one thing most people came to do. */
export function Bar() {
  const v = useVenue()
  const where = useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()

  // the list of pizzerias closes on Escape, on a click elsewhere and when the page changes
  useEffect(() => {
    const el = where.current
    if (!el) return
    el.open = false
    const close = (e: Event) => {
      if (!el.open) return
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !el.contains(e.target as Node)) {
        el.open = false
        if (e instanceof KeyboardEvent) el.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('keydown', close)
    document.addEventListener('click', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('click', close)
    }
  }, [pathname])

  return (
    <header className="bar">
      <div className="wrap bar-row">
        <a className="bar-home" href={sitePath('hub')} aria-label="Nuvola Pizza, all pizzerias">
          <Cloud />
          <Wordmark />
        </a>

        <details className="bar-where" ref={where}>
          <summary>
            <span className="sr-only">This is Nuvola </span>
            {v.short}
            <span className="sr-only">. Choose another</span>
            <Chevron />
          </summary>
          <ul className="bar-list">
            {VENUE_LIST.map((o) => (
              <li key={o.id}>
                <a href={sitePath(o.id)} aria-current={o.id === v.id ? 'true' : undefined}>
                  <span className="bar-list-name">{o.name}</span>
                  <StatusLine venue={o} />
                </a>
              </li>
            ))}
            <li>
              <a href={sitePath('hub')} className="bar-list-all">
                All about Nuvola
              </a>
            </li>
          </ul>
        </details>

        <nav className="bar-nav" aria-label={`Nuvola ${v.short}`}>
          <NavLink to="/" end>
            {v.short}
          </NavLink>
          <NavLink to="/menu/">Menu</NavLink>
          {v.unlimited && <NavLink to="/unlimited/">Unlimited</NavLink>}
          <Link to={{ pathname: '/', hash: '#visit' }}>Find us</Link>
        </nav>

        <div className="bar-cta">
          <ActionButton action={v.actions.primary} small short>
            {v.actions.primary.label}
          </ActionButton>
        </div>
      </div>
    </header>
  )
}

/** Phones: the two things to do at this pizzeria stay under the thumb, on every page. */
export function ThumbBar() {
  const v = useVenue()
  return (
    <nav className="thumb no-print" aria-label={`Book or order at Nuvola ${v.short}`}>
      <ActionButton action={v.actions.primary} small short>
        {v.actions.primary.label}
      </ActionButton>
      <ActionButton action={v.actions.secondary} small short variant="line">
        {v.actions.secondary.label}
      </ActionButton>
    </nav>
  )
}
