'use client'

import { useState } from 'react'

export default function DownloadHash({ filename, hash }: { filename: string; hash: string }) {
  const [message, setMessage] = useState('')

  async function copyHash() {
    try {
      await navigator.clipboard.writeText(hash)
      setMessage('Hash copied.')
    } catch {
      setMessage('Unable to copy. Select the hash to copy it manually.')
    }
  }

  return (
    <div className="hash-download">
      <div className="hash-row">
        <code className="hash-value">{hash}</code>
        <button className="secondary" type="button" onClick={copyHash} aria-label={`Copy ${filename} SHA-256 hash`}>
          Copy hash
        </button>
      </div>
      <span className="copy-status" role="status" aria-live="polite">{message}</span>
    </div>
  )
}
