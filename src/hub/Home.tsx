import { Cloud, Mural, Wordmark } from '../shared/Brand'
import { GROUP, VENUE_LIST } from '../shared/content'
import { Door } from '../shared/Door'
import { useUsual } from '../shared/hooks'
import { shown } from '../shared/media'
import { Photo } from '../shared/Photo'

export function Home() {
  const usual = useUsual()
  const d = GROUP.dough
  return (
    <>
      <header className="letterhead letterhead--hub">
        <div className="sign">
          <Cloud className="sign-cloud" />
          <h1 className="sign-word">
            <Wordmark className="sign-paint" />
            <span className="sr-only">Nuvola Pizza</span>
          </h1>
          <p className="sign-sub">Biga pizza</p>
        </div>
        <p className="letterhead-line">
          {GROUP.hero.line} {GROUP.hero.sub}
        </p>
      </header>

      <section className="section pizzerias" aria-labelledby="pizzerias-title">
        <div className="wrap">
          <h2 id="pizzerias-title" className="label">
            Three pizzerias
          </h2>
          <div className="doors">
            {VENUE_LIST.map((v, i) => (
              <Door key={v.id} venue={v} usual={usual === v.id} sizes={shown(100, '340px')} eager={i === 0} />
            ))}
          </div>
        </div>
      </section>

      <section className="section dough" id="dough" aria-labelledby="dough-title">
        <div className="wrap measure">
          <p className="label">{d.kicker}</p>
          <Mural className="dough-mural" />
          <h2 id="dough-title" className="section-title display">
            {d.title}
          </h2>
          <p className="dough-intro">{d.intro}</p>
          <ol className="dough-steps">
            {d.steps.map((s, i) => (
              <li key={s.short} className="rise" style={{ '--i': i } as React.CSSProperties}>
                <span className="dough-n" aria-hidden="true">
                  {['I', 'II', 'III', 'IV'][i]}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="source">
            <a href={d.source.url} target="_blank" rel="noopener">
              {d.source.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </section>

      {GROUP.people.map((p) => (
        <section key={p.name} className="section person" aria-labelledby="person-title">
          <div className="wrap person-grid">
            {p.photo && (
              <div className="person-print print">
                <Photo name={p.photo} sizes={shown(100, '440px')} />
              </div>
            )}
            <div className="person-text">
              <p className="label label--start">{p.role}</p>
              <h2 id="person-title" className="section-title display">
                {p.name}
              </h2>
              {p.quote && <blockquote className="person-quote">“{p.quote}”</blockquote>}
              <p>{p.body}</p>
              {p.source && (
                <p className="source">
                  <a href={p.source.url} target="_blank" rel="noopener">
                    {p.source.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              )}
            </div>
          </div>
        </section>
      ))}

      {GROUP.press.map((q) => (
        <figure key={q.url} className="press wrap measure">
          <blockquote className="display">“{q.quote}”</blockquote>
          <figcaption>
            <a href={q.url} target="_blank" rel="noopener">
              {q.by}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </figcaption>
        </figure>
      ))}
    </>
  )
}
