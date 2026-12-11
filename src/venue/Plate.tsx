import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { pounds, type MenuItem } from '../shared/content'
import { ActionButton } from '../shared/parts'
import { Photo } from '../shared/Photo'
import { shown } from '../shared/media'
import { useVenue } from './context'

type Pizza = MenuItem & { photo: NonNullable<MenuItem['photo']> }

/** A pizza brought to the table: tap one in the rail and it comes forward with what's on it, its price, and the ways to have it. */
export function Plate({ pizza, onClose }: { pizza: Pizza | null; onClose: () => void }) {
  // drawn outside the page (and only in the browser), so the page behind can be put out of reach
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  if (!ready) return null
  return createPortal(
    <AnimatePresence>{pizza && <Sheet key={pizza.name} pizza={pizza} onClose={onClose} />}</AnimatePresence>,
    document.body,
  )
}

function Sheet({ pizza, onClose }: { pizza: Pizza; onClose: () => void }) {
  const v = useVenue()
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.getElementById('root')
    const back = document.activeElement as HTMLElement | null
    root?.setAttribute('inert', '')
    document.documentElement.classList.add('is-plated')
    box.current?.querySelector<HTMLElement>('.plate-close')?.focus()
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab' || !box.current) return
      // Tab stays on the plate
      const stops = [...box.current.querySelectorAll<HTMLElement>('a[href], button')]
      const first = stops[0]
      const last = stops[stops.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', keys)
    return () => {
      document.removeEventListener('keydown', keys)
      root?.removeAttribute('inert')
      document.documentElement.classList.remove('is-plated')
      back?.focus({ preventScroll: true })
    }
  }, [onClose])

  return (
    <m.div
      className="plate-back"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <m.div
        ref={box}
        className="plate"
        role="dialog"
        aria-modal="true"
        aria-labelledby="plate-name"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
      >
        <m.div
          className="plate-photo"
          initial={{ rotate: -50, scale: 0.7 }}
          animate={{ rotate: 0, scale: 1 }}
          exit={{ rotate: 20, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        >
          <Photo name={pizza.photo} sizes={shown(80, '420px')} eager alt="" />
        </m.div>
        <p className="caps plate-kicker">Nuvola {v.short}</p>
        <h2 id="plate-name" className="display">
          {pizza.name}
        </h2>
        <p className="plate-price">{pounds(pizza.price)}</p>
        {pizza.description && <p className="plate-desc">{pizza.description}</p>}
        {pizza.signature && <p className="plate-desc plate-signature">{pizza.signature}</p>}
        <div className="plate-actions">
          <ActionButton action={v.actions.primary} wide />
          <ActionButton action={v.actions.secondary} variant="line" wide />
        </div>
        <button type="button" className="plate-close" onClick={onClose}>
          <span aria-hidden="true">×</span>
          <span className="sr-only">Close</span>
        </button>
      </m.div>
    </m.div>
  )
}
