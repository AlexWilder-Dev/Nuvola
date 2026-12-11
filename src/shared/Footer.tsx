import { Mural, Wordmark } from './Brand'
import { useYear } from './clock'
import { GROUP, VENUE_LIST } from './content'
import { StatusLine } from './parts'
import { sitePath, type SiteId } from './sites'

/** The same footer on all four sites: every pizzeria, how to reach us, and the small print. */
export function Footer({ here }: { here: SiteId }) {
  const year = useYear()
  return (
    <footer className="footer">
      <div className="wrap footer-top">
        <a className="footer-brand" href={sitePath('hub')}>
          <Mural />
          <Wordmark />
          <span className="sr-only">Nuvola</span>
          <span className="caps">Biga pizza</span>
          <span className="sr-only">: all three pizzerias</span>
        </a>
        <ul className="footer-venues">
          {VENUE_LIST.map((v) => (
            <li key={v.id}>
              <a className="footer-venue" href={sitePath(v.id)} aria-current={v.id === here ? 'page' : undefined}>
                {v.name}
              </a>
              <p>{v.address.line}</p>
              {v.phone && (
                <p>
                  <a href={`tel:${v.phone.replace(/\s/g, '')}`}>{v.phone}</a>
                </p>
              )}
              <StatusLine venue={v} />
              <p className="footer-links">
                <a href={sitePath(v.id, 'menu/')}>Menu</a>
                <a href={v.actions.primary.href} target="_blank" rel="noopener">
                  {v.actions.primary.label}
                  <span className="sr-only">
                    {' '}
                    at {v.name} (opens {v.actions.primary.via} in a new tab)
                  </span>
                </a>
              </p>
            </li>
          ))}
        </ul>
        <div className="footer-contact">
          <p className="caps">Say hello</p>
          <p>
            <a href={`mailto:${GROUP.email}`}>{GROUP.email}</a>
          </p>
          {GROUP.socials.map((s) => (
            <p key={s.url}>
              <a href={s.url} target="_blank" rel="noopener">
                {s.label} <span className="muted-on">{s.handle}</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          ))}
        </div>
      </div>
      <div className="wrap footer-base">
        <p>
          © {year} {GROUP.legal}
        </p>
        <p>
          <a href={sitePath('hub', 'privacy/')}>Privacy</a>
        </p>
        <p>Site by AlexWilder-Dev</p>
      </div>
    </footer>
  )
}
