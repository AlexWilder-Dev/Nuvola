import { Link } from 'react-router-dom'
import { pounds, type MenuItem, type MenuSection } from '../shared/content'
import { Arrow } from '../shared/Icons'
import { ActionButton } from '../shared/parts'
import { Photo } from '../shared/Photo'
import { useVenue } from './context'

/** 2026-12-10 → 10 December 2026 */
const checkedOn = (d: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d + 'T12:00:00Z'))

// The looped rule under NUVOLA on the printed Brixton menus.
const Flourish = () => (
  <svg className="menu-flourish" viewBox="0 0 300 26" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M2 15c28 0 40-9 64-6 14 2 18 9 12 11-7 2-9-9 0-11 14-3 36 9 58 8 22-1 34-11 50-9 9 1 11 9 5 11-6 2-9-8 0-11 18-6 36 9 62 8 18 0 28-6 45-6"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
)

function Price({ item, sizes }: { item: MenuItem; sizes?: string[] }) {
  const prices = item.price.split(' / ')
  if (prices.length === 1) return <p className="menu-price">{pounds(item.price)}</p>
  return (
    <p className="menu-price menu-price--sizes">
      {prices.map((p, i) => (
        <span key={i}>
          <span className="sr-only">{sizes?.[i]}: </span>
          {pounds(p)}
        </span>
      ))}
    </p>
  )
}

function Section({ section, menuId }: { section: MenuSection; menuId: string }) {
  const id = `${menuId}-${section.id}`
  return (
    <section
      className={`menu-section ${section.compact ? 'menu-section--compact' : ''}`}
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
    >
      <h3 className="menu-section-title" id={`${id}-title`}>
        {section.title}
      </h3>
      {section.note && <p className="menu-section-note">{section.note}</p>}
      {section.sizes && (
        <p className="menu-sizes" aria-hidden="true">
          {section.sizes.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </p>
      )}
      <ul className="menu-list">
        {section.items.map((item) => (
          <li key={item.name} className={`menu-item ${item.photo ? 'has-photo' : ''}`}>
            {item.photo && <Photo name={item.photo} className="menu-photo" sizes="84px" alt="" />}
            <div className="menu-text">
              <p className="menu-name">
                {item.name}
                {item.marks?.map((m) => (
                  <span key={m} className="menu-mark">
                    {m}
                  </span>
                ))}
              </p>
              {item.description && <p className="menu-desc">{item.description}</p>}
              {item.signature && <p className="menu-signature">{item.signature}</p>}
            </div>
            <Price item={item} sizes={section.sizes} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The whole menu, set like Nuvola's printed one, with every section on the page and a row of jumps to each. */
export function MenuPage() {
  const v = useVenue()
  const { menus } = v.menu
  return (
    <div className="menu-page">
      <div className="wrap">
        <header className="menu-head">
          <p className="menu-brand" aria-hidden="true">
            NUVOLA
          </p>
          <Flourish />
          <h1 className="display">
            Menu <span className="menu-head-site">· {v.name}</span>
          </h1>
          <p className="lede">{v.menu.intro}</p>
          {v.menu.note && <p className="menu-note">{v.menu.note}</p>}
        </header>

        <nav className="menu-jumps no-print" aria-label="Menu sections">
          <ul>
            {menus.flatMap((m) =>
              m.sections
                .filter((s) => !s.compact)
                .map((s) => (
                  <li key={m.id + s.id}>
                    <a href={`#${m.id}-${s.id}`}>{s.title}</a>
                  </li>
                )),
            )}
          </ul>
        </nav>

        {menus.map((m) => (
          <section key={m.id} className={`menu-sheet menu-sheet--${m.id}`} aria-labelledby={`menu-${m.id}`}>
            <h2 className="menu-sheet-title display" id={`menu-${m.id}`}>
              {m.title}
            </h2>
            <div className="menu-columns">
              {m.sections.map((s) => (
                <Section key={s.id} section={s} menuId={m.id} />
              ))}
            </div>
          </section>
        ))}

        <footer className="menu-foot">
          <p className="muted">
            {v.menu.sourceNote ?? (
              <>
                Prices in pounds, from our{' '}
                {v.menu.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && (i === v.menu.sources.length - 1 ? ' and ' : ', ')}
                    <a href={s.url} target="_blank" rel="noopener">
                      {s.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </span>
                ))}
                .
              </>
            )}{' '}
            Checked {checkedOn(v.menu.checked)}.
          </p>
          <div className="menu-foot-actions no-print">
            <ActionButton action={v.actions.primary} />
            <ActionButton action={v.actions.secondary} variant="line" />
            {v.delivery && (
              <Link className="link" to={{ pathname: '/', hash: '#delivery' }}>
                Delivery and collection <Arrow />
              </Link>
            )}
          </div>
        </footer>
      </div>
    </div>
  )
}
