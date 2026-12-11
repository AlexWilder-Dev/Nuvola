import { Navigate } from 'react-router-dom'
import { Tick } from '../shared/Icons'
import { ActionButton, StatusLine } from '../shared/parts'
import { Photo } from '../shared/Photo'
import { shown } from '../shared/media'
import { useVenue } from './context'

/** Unlimited Pizza & Drinks: what you get, how the ninety minutes work, and the way to book it. */
export function Unlimited() {
  const v = useVenue()
  const u = v.unlimited
  if (!u) return <Navigate to="/" replace />
  return (
    <div className="unlimited">
      <section className="wrap unlimited-top">
        <p className="caps">{v.name}</p>
        <h1 className="unlimited-word display prove">Unlimited</h1>
        <p className="unlimited-sub display">pizza and drinks</p>
        <p className="unlimited-price">
          <strong>{u.price}</strong> · {u.length}
        </p>
        <p className="lede">{u.lede}</p>
        <ActionButton action={u.action} />
      </section>

      <section className="wrap unlimited-grid" aria-label="What’s included and how it works">
        <div className="unlimited-card rise">
          <h2 className="caps">On the table</h2>
          <ul className="unlimited-includes">
            {u.includes.map((i) => (
              <li key={i}>
                <Tick /> {i}
              </li>
            ))}
          </ul>
        </div>
        <div className="unlimited-card rise" style={{ '--i': 1 } as React.CSSProperties}>
          <h2 className="caps">How it works</h2>
          <ol className="steps">
            {u.how.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ol>
        </div>
        <Photo name="aubergine-pizza-spritz" className="unlimited-photo rise" sizes={shown(100, '40vw')} />
      </section>

      <section className="wrap unlimited-book">
        <StatusLine venue={v} />
        <p className="muted">{u.smallPrint}</p>
        <ActionButton action={u.action} />
      </section>
    </div>
  )
}
