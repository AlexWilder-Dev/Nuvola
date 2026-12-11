import { GROUP } from '../shared/content'
import { sitePath } from '../shared/sites'

/** What the sites keep and send, in plain words. */
export function Privacy() {
  return (
    <section className="section prose-page">
      <div className="wrap prose">
        <p className="caps">
          <a href={sitePath('hub')}>Nuvola Pizza</a>
        </p>
        <h1 className="display">Privacy</h1>
        <p className="lede">These sites don’t ask who you are, don’t use advertising or tracking cookies, and have no forms to fill in.</p>
        <h2>What stays on your device</h2>
        <p>
          When you open one of our pizzerias’ sites, your browser remembers which one, so the main page can show it as “Your usual” next
          time. That note never leaves your device, and clearing your browser’s site data removes it.
        </p>
        <h2>Booking, ordering and maps</h2>
        <p>
          Tables are booked on OpenTable or through Boxpark, food is ordered on me&amp;u, Just Eat and Uber Eats, and directions open in
          Google Maps. Each of those is its own service with its own privacy policy, and nothing is sent to them until you follow the link.
        </p>
        <h2>This preview</h2>
        <p>
          While the sites are a preview, opening one sends a single anonymous note that a page was opened (the page’s address and, if the
          link carried one, a short tag). It holds no name, no contact details and nothing about your device.
        </p>
        <h2>Questions</h2>
        <p>
          Write to <a href={`mailto:${GROUP.email}`}>{GROUP.email}</a>.
        </p>
      </div>
    </section>
  )
}
