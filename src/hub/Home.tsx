import { Cloud, Wordmark } from '../shared/Brand'
import { GROUP, VENUE_LIST } from '../shared/content'
import { Door } from '../shared/Door'
import { useUsual } from '../shared/hooks'
import { shown } from '../shared/media'
import { Rating } from '../shared/parts'
import { Photo } from '../shared/Photo'
import { sitePath } from '../shared/sites'
import { Dough } from './Dough'

export function Home() {
  const usual = useUsual()
  return (
    <>
      <section className="street" aria-labelledby="street-title">
        <div className="wrap street-top">
          <div className="sign">
            <Cloud className="sign-cloud" />
            <h1 className="sign-word">
              <Wordmark className="sign-paint" />
              <span className="sr-only">Nuvola Pizza</span>
            </h1>
            <p className="sign-sub">Biga pizza</p>
          </div>
          <p className="street-line">
            <strong>{GROUP.hero.line}</strong> {GROUP.hero.sub}
          </p>
        </div>
        <h2 id="street-title" className="sr-only">
          Choose your Nuvola
        </h2>
        <div className="doors">
          {VENUE_LIST.map((v, i) => (
            <Door key={v.id} venue={v} index={i} usual={usual === v.id} sizes={shown(31, '34vw')} eager={i === 0} />
          ))}
        </div>
      </section>

      <Dough />

      {GROUP.people.map((p) => (
        <section key={p.name} className="person sheet sheet--deep" aria-labelledby="person-title">
          {p.photo && <Photo name={p.photo} className="person-photo" sizes={shown(100, '50vw')} />}
          <div className="person-text">
            <p className="kicker">{p.role}</p>
            <h2 id="person-title" className="title paint">
              {p.name}
            </h2>
            {p.quote && <blockquote className="person-quote">“{p.quote}”</blockquote>}
            <p className="person-body">{p.body}</p>
            {p.source && (
              <p className="person-source">
                <a href={p.source.url} target="_blank" rel="noopener">
                  {p.source.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            )}
          </div>
        </section>
      ))}

      {GROUP.press.map((q) => (
        <figure key={q.url} className="press sheet sheet--soft">
          <div className="wrap">
            <Cloud className="press-cloud" />
            <blockquote className="press-quote rise">“{q.quote}”</blockquote>
            <figcaption className="press-by">
              <a href={q.url} target="_blank" rel="noopener">
                {q.by}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </figcaption>
          </div>
        </figure>
      ))}

      <section className="said" aria-labelledby="said-title">
        <div className="said-head sheet sheet--paper">
          <div className="wrap">
            <p className="kicker">From the tables</p>
            <h2 id="said-title" className="title paint">
              What people say
            </h2>
          </div>
        </div>
        <ul className="said-row">
          {VENUE_LIST.filter((v) => v.reviews.length > 0).map((v, i) => (
            <li key={v.id} className={`said-tile said-tile--${v.id} rise`} style={{ '--i': i } as React.CSSProperties}>
              <figure>
                <blockquote>“{v.reviews[0].text}”</blockquote>
                <figcaption>
                  {v.reviews[0].author}, {v.reviews[0].source}
                </figcaption>
              </figure>
              <p className="said-where">
                <a href={sitePath(v.id)}>{v.name}</a>
              </p>
              <Rating venue={v} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
