import { useEffect, useRef } from 'react'
import { GROUP } from '../shared/content'
import { Photo } from '../shared/Photo'
import { shown } from '../shared/media'

const FLOUR: [number, number, number][] = [
  [176, 297, 2.5],
  [204, 312, 2],
  [398, 300, 2.5],
  [421, 314, 2],
  [150, 314, 3],
  [452, 306, 2],
  [228, 318, 2],
  [372, 318, 3],
  [330, 312, 2],
  [264, 316, 2],
]
const BUBBLES: [number, number, number][] = [
  [247, 268, 9],
  [286, 236, 14],
  [328, 262, 8],
  [356, 234, 12],
  [300, 284, 7],
  [232, 240, 7],
  [270, 198, 8],
  [322, 190, 11],
  [372, 272, 7],
  [214, 278, 5],
  [300, 166, 7],
  [344, 290, 5],
]

/**
 * The dough, told as you scroll: a biga on the bench, about sixty hours of
 * proving, the cloud it's named after, then the pizza out of the oven, which
 * is the mural on the wall at Brixton.
 *
 * The moves are CSS animations (hub.css), held still; scrolling sets how far
 * through them the page is. Without scripts, or for anyone who has asked for
 * less motion, the four steps simply read down the page beside the finished picture.
 */
export function Dough() {
  const track = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const d = GROUP.dough

  useEffect(() => {
    const el = track.current
    if (!el || !document.documentElement.classList.contains('seq')) return
    let anims: Animation[] = []
    let raf = 0
    let near = false
    const collect = () => {
      anims = el.getAnimations({ subtree: true })
      for (const a of anims) a.pause()
    }
    const frame = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)))
      for (const a of anims) a.currentTime = p * 1000
      if (count.current) count.current.textContent = String(Math.round(d.hours * Math.min(1, Math.max(0, (p - 0.04) / 0.6))))
    }
    const tick = () => {
      if (near && !raf) raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting
        if (near) {
          collect()
          tick()
        }
      },
      { rootMargin: '25% 0px' },
    )
    io.observe(el)
    window.addEventListener('scroll', tick, { passive: true })
    window.addEventListener('resize', tick)
    collect()
    frame()
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', tick)
      window.removeEventListener('resize', tick)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [d.hours])

  return (
    <section className="dough" id="dough" aria-labelledby="dough-title">
      <div className="wrap dough-intro">
        <p className="caps">{d.kicker}</p>
        <h2 id="dough-title" className="display">
          {d.title}
        </h2>
        <p className="lede">{d.intro}</p>
      </div>

      <div className="dough-track" ref={track}>
        <div className="dough-stage">
          <div className="wrap dough-grid">
            <ol className="dough-ticks" aria-hidden="true">
              {d.steps.map((s, i) => (
                <li key={s.short} className={`dough-tick dough-tick--${i}`}>
                  <span />
                  {s.short}
                </li>
              ))}
            </ol>

            <ol className="dough-steps">
              {d.steps.map((s, i) => (
                <li key={s.short} className={`dough-step dough-step--${i}`}>
                  <p className="caps">{s.label}</p>
                  <h3 className="display">{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="dough-art" aria-hidden="true">
              <p className="dough-clock">
                <span className="dough-clock-n" ref={count}>
                  {d.hours}
                </span>
                <span className="caps">hours</span>
              </p>
              <div className="dough-pizza">
                <Photo name="pizza-round" alt="" sizes={shown(62, '400px')} />
              </div>
              <svg className="dough-svg" viewBox="0 0 600 330" focusable="false">
                <line className="dough-bench" x1="96" x2="504" y1="305" y2="305" />
                <g className="dough-flour">
                  {FLOUR.map(([x, y, r], i) => (
                    <circle key={i} cx={x} cy={y} r={r} />
                  ))}
                </g>
                <g className="dough-blobs">
                  <circle className="blob blob--l" cx="115" cy="205" r="100" />
                  <circle className="blob blob--m" cx="300" cy="150" r="138" />
                  <circle className="blob blob--r" cx="495" cy="220" r="85" />
                  <rect className="blob blob--b" x="40" y="200" width="530" height="105" rx="22" />
                </g>
                <g className="dough-bubbles">
                  {BUBBLES.map(([x, y, r], i) => (
                    <circle key={i} cx={x} cy={y} r={r} style={{ '--b': i } as React.CSSProperties} />
                  ))}
                </g>
                <use href="#nuvola-cloud" className="dough-cloud" x="0" y="2" width="600" height="313" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <p className="wrap dough-source muted">
        <a href={d.source.url} target="_blank" rel="noopener">
          {d.source.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </section>
  )
}
