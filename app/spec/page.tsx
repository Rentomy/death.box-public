import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Metadata } from 'next'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import DownloadHash from '../download-hash'
import SiteFooter from '../site-footer'
import SiteHeader from '../site-header'

export const metadata: Metadata = {
  title: 'death.box Memo Format v1',
  description: 'The open death.box memo format specification, including the encryption and XRPL memo layout.',
}

const specHash = '917a20ebfa07674b93914710571b5cedd1f074ed4edd67f65cd86070b0528c2f'

export default async function SpecPage() {
  const source = await readFile(join(process.cwd(), 'public/downloads/SPEC.md'), 'utf8')
  const markdown = source.replace(/^# death\.box Memo Format v1\s*\r?\n\s*This specification[^\r\n]*\r?\n/, '')

  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="page-content spec-page">
        <h1>death.box Memo Format v1</h1>
        <p className="lead">This specification is enough to decrypt death.box messages without the death.box website.</p>
        <section className="download-section" aria-labelledby="spec-download-heading">
          <h2 id="spec-download-heading">Download</h2>
          <a className="secondary download-button" href="/downloads/SPEC.md" download>Download SPEC.md</a>
          <DownloadHash filename="SPEC.md" hash={specHash} />
        </section>
        <article className="markdown-body">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table: ({ children }) => (
                <div className="table-scroll" role="region" aria-label="Scrollable specification table" tabIndex={0}>
                  <table>{children}</table>
                </div>
              ),
              pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
            }}
          >
            {markdown}
          </ReactMarkdown>
        </article>
        <p className="spec-tool-link"><a href="/decrypt">Open decryption tool</a></p>
        <p className="privacy-notice">Never share your passphrase or private keys with an AI agent, chatbot or any third-party tool. Decrypt only in your own browser.</p>
      </main>
      <SiteFooter />
    </div>
  )
}
