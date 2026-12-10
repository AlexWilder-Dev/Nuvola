import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Sprite } from '../shared/Brand'
import { ClockProvider } from '../shared/clock'
import { VENUES } from '../shared/content'
import { Footer } from '../shared/Footer'
import { rememberUsual, useReveal } from '../shared/hooks'
import { Motion } from '../shared/Motion'
import { usePageMeta, useScrollManagement } from '../shared/page'
import { siteUrl, type VenueId } from '../shared/sites'
import { Bar, ThumbBar } from './Bar'
import { VenueCtx } from './context'
import { Home } from './Home'
import { MenuPage } from './MenuPage'
import { Unlimited } from './Unlimited'

export { FRONT_SIZES } from './Home'

/** One pizzeria's whole site. The three share their parts; the content file and stylesheet make each its own. */
export function VenueApp({ id }: { id: VenueId }) {
  return (
    <Motion>
      <ClockProvider>
        <VenueCtx.Provider value={VENUES[id]}>
          <Shell id={id} />
        </VenueCtx.Provider>
      </ClockProvider>
    </Motion>
  )
}

function Shell({ id }: { id: VenueId }) {
  const v = VENUES[id]
  const { pathname } = useLocation()
  useScrollManagement()
  usePageMeta(v.pages, (sub) => siteUrl(id, sub))
  useReveal(pathname)
  // the main site shows this one as "Your usual" next time
  useEffect(() => rememberUsual(id), [id])
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Sprite />
      <Bar />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<MenuPage />} />
          {v.unlimited && <Route path="/unlimited" element={<Unlimited />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer here={id} />
      <ThumbBar />
    </>
  )
}
