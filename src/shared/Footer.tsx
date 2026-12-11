import { Mural, Wordmark } from './Brand'
import { useYear } from './clock'
import { GROUP } from './content'
import { sitePath, type SiteId } from './sites'

/** The same footer on all four sites: the mark, how to reach us, and the small print. */
export function Footer({ here: _here }: { here: SiteId }) {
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
