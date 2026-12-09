import type { Metadata } from 'next'
import Link from 'next/link'
import SiteFooter from '../site-footer'
import SiteHeader from '../site-header'

export const metadata: Metadata = {
  title: 'Security Policy',
  description: 'How to report a security issue in death.box.',
}

export default function SecurityPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="page-content markdown-body">
        <h1>Security Policy</h1>
        <p className="lead">death.box is a client-side tool. Messages are encrypted in your browser before anything is written to the XRP Ledger. If you find a security issue, please tell me.</p>

        <section aria-labelledby="reporting">
          <h2 id="reporting">Reporting</h2>
          <ul className="list-disc">
            <li>Send reports to <a className="underline" href="mailto:mail@death.box">mail@death.box</a>.</li>
            <li>Please include a description, steps to reproduce, and the affected URL or file.</li>
            <li>Reports in English, please.</li>
          </ul>
        </section>

        <section aria-labelledby="scope">
          <h2 id="scope">Scope</h2>
          <ul className="list-disc">
            <li>In scope: the death.box website, decrypt.html, the published <Link className="underline" href="/spec">format specification (SPEC)</Link>, and the client-side encryption and decryption logic.</li>
            <li>Out of scope: vulnerabilities in third-party services and infrastructure (Cloudflare, Vercel, the XRP Ledger itself, browsers, wallets), social engineering, spam, denial-of-service testing, and anything that requires physical access.</li>
          </ul>
        </section>

        <section aria-labelledby="expectations">
          <h2 id="expectations">What to expect</h2>
          <ul className="list-disc">
            <li>I will try to acknowledge your report within 7 days.</li>
            <li>I will keep you updated on the progress of a fix where I can.</li>
            <li>This is a personal, independent project. There is no bug bounty and no guaranteed response time or fix timeline.</li>
          </ul>
        </section>

        <section aria-labelledby="rules">
          <h2 id="rules">Rules</h2>
          <ul className="list-disc">
            <li>Do not access, modify or destroy data that belongs to other people.</li>
            <li>Only test with your own messages and your own wallets.</li>
            <li>Please give me reasonable time to fix an issue before you disclose it publicly.</li>
            <li>Good-faith research that follows these rules is welcome, and I will not take action against it.</li>
          </ul>
        </section>

        <section aria-labelledby="machine-readable">
          <h2 id="machine-readable">Machine-readable</h2>
          <p><a className="underline" href="/.well-known/security.txt">/.well-known/security.txt</a></p>
        </section>

        <p className="lead">Last updated: December 2026</p>
      </main>
      <SiteFooter />
    </div>
  )
}
