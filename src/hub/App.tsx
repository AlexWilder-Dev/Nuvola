import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Sprite } from '../shared/Brand'
import { ClockProvider } from '../shared/clock'
import { GROUP } from '../shared/content'
import { Footer } from '../shared/Footer'
import { useReveal } from '../shared/hooks'
import { Motion } from '../shared/Motion'
import { usePageMeta, useScrollManagement } from '../shared/page'
import { siteUrl } from '../shared/sites'
import { Home } from './Home'
import { Privacy } from './Privacy'

const url = (sub: string) => siteUrl('hub', sub)

export function App() {
  return (
    <Motion>
      <ClockProvider>
        <Shell />
      </ClockProvider>
    </Motion>
  )
}

function Shell() {
  const { pathname } = useLocation()
  useScrollManagement()
  usePageMeta(GROUP.pages, url)
  useReveal(pathname)
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Sprite />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer here="hub" />
    </>
  )
}
