import './styles/fonts.css'
import './styles/base.css'
import './styles/parts.css'
import { StrictMode, type ComponentType } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { basename, type SiteId } from './sites'

/* Each page is prerendered for search engines, link previews and a fast first
   paint. React takes that page over in place (hydration) rather than redrawing
   it, then brings in the visitor's own time of day. */
export function mount(site: SiteId, App: ComponentType) {
  const root = document.getElementById('root')!
  // a home page reached without its trailing slash (/brixton) takes it on,
  // so the router, whose base path ends in a slash, still finds the page
  const home = basename(site)
  if (location.pathname + '/' === home) history.replaceState(history.state, '', home + location.search + location.hash)
  const app = (
    <StrictMode>
      <BrowserRouter basename={home}>
        <App />
      </BrowserRouter>
    </StrictMode>
  )
  const start = () => {
    // the dev server sends an empty page; built pages arrive drawn
    if (root.firstElementChild && !root.hasAttribute('data-fresh')) hydrateRoot(root, app)
    else createRoot(root).render(app)
  }
  // the browser paints the prerendered page first, then React takes it over
  if (document.visibilityState === 'visible') requestAnimationFrame(() => setTimeout(start, 0))
  else start()
}
