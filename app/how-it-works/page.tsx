import type { Metadata } from 'next'
import { HowItWorksContent } from '../how-it-works-section'
import SiteFooter from '../site-footer'
import SiteHeader from '../site-header'

export const metadata: Metadata = {
  title: 'How it works | death.box',
  description: 'How death.box encrypts a message in your browser and publishes it as a memo on the XRP Ledger, and what stays visible on the ledger.',
}

export default function HowItWorksPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="page-content how-it-works-page">
        <h1>How it works</h1>
        <p className="lead">What happens to a message between entering it in your browser and reading it back from the XRP Ledger.</p>
        <div className="how-it-works-content">
          <HowItWorksContent showTitle={false} />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
