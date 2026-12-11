import { useEffect, useRef } from 'react'
import { Cloud } from '../shared/Brand'
import { GROUP } from '../shared/content'
import { Photo } from '../shared/Photo'
import { shown } from '../shared/media'

// where the dough's surface opens up as it proves: [x, y, r] on the 400×260 drawing
const BUBBLES: [number, number, number][] = [
  [150, 186, 7],
  [192, 156, 10],
  [244, 176, 6],
  [270, 150, 8],
  [214, 204, 5],
  [168, 214, 4],
  [232, 138, 5],
  [296, 192, 5],
  [120, 206, 4],
  [262, 212, 4],
]
const FLOUR: [number, number, number][] = [
  [70, 232, 2.5],
  [96, 240, 1.6],
  [318, 236, 2.2],
  [344, 242, 1.5],
  [52, 244, 1.8],
  [362, 232, 1.6],
  [120, 246, 1.4],
  [290, 246, 2],
]

/**
 * The dough, told as you scroll, on one screen that stays put: a biga on the
 * floured bench; about sixty hours as it proves and fills with air; the cloud
 * it's named after; then the oven, and the pizza under the cloud, as painted on
 * the wall at Brixton. The light changes with each step, from flour to sky to fire.
 *
 * The moves are CSS animations (hub.css) held still; scrolling sets how far
 * through them the page is. Without scripts, or for anyone who has asked for
 * less motion, the four steps read down the page beside the finished picture.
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
      // the hours run while the dough proves (the first half of the scroll)
      if (count.current) count.current.textContent = String(Math.round(d.hours * Math.min(1, Math.max(0, (p - 0.06) / 0.46))))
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
      <div className="dough-intro sheet sheet--paper">
        <div className="wrap">
          <p className="kicker">{d.kicker}</p>
          <h2 id="dough-title" className="title paint">
            {d.title}
          </h2>
          <p className="lede dough-lede">{d.intro}</p>
        </div>
      </div>

      <div className="dough-track" ref={track}>
        <div className="dough-stage">
          <div className="dough-glow" aria-hidden="true" />
          <ol className="dough-ticks" aria-hidden="true">
            {d.steps.map((s, i) => (
              <li key={s.short} className={`dough-tick dough-tick--${i}`}>
                <span className="dough-tick-bar">
                  <span />
                </span>
                {s.short}
              </li>
            ))}
          </ol>

          <p className="dough-clock" aria-hidden="true">
            <span className="dough-clock-n" ref={count}>
              {d.hours}
            </span>
            <span className="dough-clock-unit">hours</span>
          </p>

          <div className="dough-art" aria-hidden="true">
            <div className="dough-pizza">
              <Photo name="pizza-round" alt="" sizes={shown(70, '440px')} />
            </div>
            <svg className="dough-ball" viewBox="0 0 400 260" focusable="false">
              <defs>
                <radialGradient id="dough-skin" cx="42%" cy="34%" r="70%">
                  <stop offset="0" stopColor="#fffaf0" />
                  <stop offset="0.55" stopColor="#f2e3c2" />
                  <stop offset="1" stopColor="#d9bf8d" />
                </radialGradient>
                <radialGradient id="dough-shade" cx="50%" cy="50%" r="50%">
                  <stop offset="0" stopColor="#5a4426" stopOpacity="0.32" />
                  <stop offset="1" stopColor="#5a4426" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse className="dough-shadow" cx="200" cy="238" rx="150" ry="16" fill="url(#dough-shade)" />
              <g className="dough-flour">
                {FLOUR.map(([x, y, r], i) => (
                  <circle key={i} cx={x} cy={y} r={r} />
                ))}
              </g>
              <g className="dough-body">
                <path d="M74 238C42 238 40 172 96 138C142 110 258 110 304 138C360 172 358 238 326 238Z" fill="url(#dough-skin)" />
                <path className="dough-sheen" d="M122 152C146 132 176 124 206 124" />
              </g>
              <g className="dough-bubbles">
                {BUBBLES.map(([x, y, r], i) => (
                  <circle key={i} cx={x} cy={y} r={r} style={{ '--b': i } as React.CSSProperties} />
                ))}
              </g>
            </svg>
            <div className="dough-cloud">
              <Cloud />
            </div>
          </div>

          <ol className="dough-steps">
            {d.steps.map((s, i) => (
              <li key={s.short} className={`dough-step dough-step--${i}`}>
                <p className="dough-step-n">
                  {String(i + 1).padStart(2, '0')} · {s.label}
                </p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <p className="dough-source">
        <a href={d.source.url} target="_blank" rel="noopener">
          {d.source.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </section>
  )
}
