import { useEffect, useState } from 'react'

/** Marks .rise and .prove elements as they come into view (see base.css). Scans again when `again` changes. */
export function useReveal(again?: unknown) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('.rise:not(.is-in), .prove:not(.is-in), .paint:not(.is-in)')]
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [again])
}

const KEY = 'nuvola-site'

/** The pizzeria this visitor last opened, remembered on their device ("Your usual"). */
export function useUsual() {
  const [usual, setUsual] = useState<string | null>(null)
  useEffect(() => {
    try {
      setUsual(localStorage.getItem(KEY))
    } catch {
      /* private mode: nothing is remembered */
    }
  }, [])
  return usual
}

export function rememberUsual(id: string) {
  try {
    localStorage.setItem(KEY, id)
  } catch {
    /* private mode */
  }
}

/** Whether the visitor has asked their device for less motion. */
export function useReducedMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduce(q.matches)
    on()
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return reduce
}
