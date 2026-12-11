import { Cloud, Wordmark } from '../shared/Brand'
import { GROUP, VENUE_LIST } from '../shared/content'
import { Door } from '../shared/Door'
import { useUsual } from '../shared/hooks'
import { Tick } from '../shared/Icons'
import { Rating } from '../shared/parts'
import { Photo } from '../shared/Photo'
import { shown } from '../shared/media'
import { sitePath } from '../shared/sites'
import { Dough } from './Dough'

export function Home() {
  const usual = useUsual()
  return (
    <>
      <section className="street" aria-labelledby="street-title">
        <div className="wrap">
          <div className="street-top">
            <div className="sign">
              <Cloud className="sign-cloud" />
              <h1 className="sign-word">
                <Wordmark className="sign-paint" />
                <span className="sr-only">Nuvola Pizza</span>
              </h1>
              <p className="sign-sub caps">Biga pizza</p>
            </div>
            <p className="street-line lede">
              <strong>{GROUP.hero.line}</strong> {GROUP.hero.sub}
            </p>
          </div>
          <h2 id="street-title" className="sr-only">
            Choose your Nuvola
          </h2>
          <div className="doors">
            {VENUE_LIST.map((v, i) => (
              <Door
                key={v.id}
                venue={v}
                index={i}
                usual={usual === v.id}
                sizes={shown(34, '(max-width: 1320px) 31vw, 400px')}
                eager={i === 0}
              />
            ))}
          </div>
        </div>
      </section>

      <Dough />

      <section className="section people" aria-labelledby="people-title">
        <div className="wrap people-grid">
          {GROUP.people.map((p) => (
            <article key={p.name} className="person">
              {p.photo && <Photo name={p.photo} className="person-photo rise" sizes={shown(100, '560px')} />}
              <div className="person-text">
                <p className="caps">{p.role}</p>
                <h2 id="people-title" className="display prove">
                  {p.name}
                </h2>
                <p className="lede">{p.body}</p>
                {p.quote && <blockquote className="person-quote display">“{p.quote}”</blockquote>}
                {p.source && (
                  <p className="person-source muted">
                    <a href={p.source.url} target="_blank" rel="noopener">
                      {p.source.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </p>
                )}
              </div>
            </article>
          ))}
          {GROUP.press.map((q) => (
            <figure key={q.url} className="press rise">
              <blockquote className="display">“{q.quote}”</blockquote>
              <figcaption>
                <a href={q.url} target="_blank" rel="noopener">
                  {q.by}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="section which" aria-labelledby="which-title">
        <div className="wrap">
          <div className="section-head">
            <p className="caps">Same dough, three rooms</p>
            <h2 id="which-title" className="display">
              Which Nuvola?
            </h2>
          </div>
          <div className="board-scroll" tabIndex={0} role="group" aria-label="The three pizzerias compared. Scroll sideways for more">
            <table className="board">
              <thead>
                <tr>
                  <td />
                  {VENUE_LIST.map((v) => (
                    <th key={v.id} scope="col">
                      <a href={sitePath(v.id)}>{v.short}</a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GROUP.board.map((row) => (
                  <tr key={row.key}>
                    <th scope="row">{row.label}</th>
                    {VENUE_LIST.map((v) => {
                      const val = v.board[row.key]
                      return (
                        <td key={v.id} className={val ? 'is-yes' : 'is-no'}>
                          {val === true ? (
                            <>
                              <Tick />
                              <span className="sr-only">Yes</span>
                            </>
                          ) : val ? (
                            val
                          ) : (
                            <>
                              <span aria-hidden="true">–</span>
                              <span className="sr-only">No</span>
                            </>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section said" aria-labelledby="said-title">
        <div className="wrap">
          <div className="section-head">
            <p className="caps">From the tables</p>
            <h2 id="said-title" className="display">
              What people say
            </h2>
          </div>
          <ul className="said-grid">
            {VENUE_LIST.filter((v) => v.reviews.length > 0).map((v, i) => (
              <li key={v.id} className="said-card rise" style={{ '--i': i } as React.CSSProperties}>
                <figure>
                  <blockquote>“{v.reviews[0].text}”</blockquote>
                  <figcaption>
                    {v.reviews[0].author}, {v.reviews[0].source} · <a href={sitePath(v.id)}>{v.name}</a>
                  </figcaption>
                </figure>
                <Rating venue={v} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
