import type { Metadata } from 'next'
import Link from 'next/link'
import AddressLookup from './address-lookup'
import InlineDecryptTool from './inline-decrypt-tool'
import DownloadHash from '../download-hash'
import SiteFooter from '../site-footer'
import SiteHeader from '../site-header'

export const metadata: Metadata = {
  title: 'Decrypt a death.box message',
  description: 'Find encrypted messages sent to an XRPL destination address and decrypt them locally, or use the offline memo tool.',
}

const decryptHash = '8dfbf6a2735831b168a134f686ab2ae840b8db68d98b1cb580ee130d47c2d16d'

export default function DecryptPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="page-content">
        <h1>Decrypt a death.box message</h1>
        <p className="lead">Find messages sent to an XRPL address, or paste an encrypted memo below. Your passphrase stays in this browser.</p>
        <p className="privacy-notice">Never share your passphrase or private keys with an AI agent, chatbot or any third-party tool. Decrypt only in your own browser.</p>
        <AddressLookup />
        <section className="download-section" aria-labelledby="offline-decrypt-heading">
          <div className="panel decrypt-panel">
            <h2 id="offline-decrypt-heading">Decrypt a memo manually</h2>
            <p className="panel-description">Paste a memo from an XRPL transaction and decrypt it without looking up an address.</p>
            <InlineDecryptTool />
          </div>
        </section>
        <section className="download-section" aria-labelledby="decrypt-download-heading">
          <h2 id="decrypt-download-heading">Keep an offline copy</h2>
          <a className="primary download-button" href="/downloads/decrypt.html" download>Download decrypt.html</a>
          <DownloadHash filename="decrypt.html" hash={decryptHash} />
          <p>Save this file and keep it. It works offline, years from now, with any modern browser. Open it and paste the memo and passphrase. Compare the hash above after downloading to verify integrity. Read the <Link href="/spec">format specification</Link>.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
