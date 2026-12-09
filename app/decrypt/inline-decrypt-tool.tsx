'use client'

import { useEffect, useRef } from 'react'

export default function InlineDecryptTool() {
  const frameRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    let observer: ResizeObserver | undefined
    let observedDocument: Document | null = null
    const synchronizeFrame = () => {
      const document = frame.contentDocument
      if (!document?.body) return

      if (document !== observedDocument) {
        observer?.disconnect()
        observedDocument = document
        observer = new ResizeObserver(synchronizeFrame)
        observer.observe(document.documentElement)
        observer.observe(document.body)
      }

      if (!document.getElementById('inline-decrypt-styles')) {
        const inlineStyles = document.createElement('style')
        inlineStyles.id = 'inline-decrypt-styles'
        inlineStyles.textContent = `
          body { max-width: none; padding: 0; }
          h1, p.lead, footer { display: none; }
        `
        document.head.append(inlineStyles)
      }

      frame.style.height = `${document.documentElement.scrollHeight}px`
    }

    frame.addEventListener('load', synchronizeFrame)
    synchronizeFrame()

    return () => {
      frame.removeEventListener('load', synchronizeFrame)
      observer?.disconnect()
    }
  }, [])

  return (
    <iframe
      ref={frameRef}
      className="decrypt-frame"
      src="/downloads/decrypt.html"
      title="death.box offline memo decryption tool"
    />
  )
}
