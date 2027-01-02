'use client'

import { useEffect, useRef } from 'react'

export default function InlineDecryptTool() {
  const frameRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    let observer: ResizeObserver | undefined
    let observedDocument: Document | null = null
    let heightFrame: number | undefined

    const resizeFrame = () => {
      heightFrame = undefined
      const frameDocument = frame.contentDocument
      if (!frameDocument?.body) return

      const bodyRect = frameDocument.body.getBoundingClientRect()
      const contentHeight = Math.ceil(
        Math.max(frameDocument.body.scrollHeight, bodyRect.height)
      )

      const height = `${contentHeight}px`
      if (frame.style.height !== height) {
        frame.style.height = height
      }
    }

    const scheduleResize = () => {
      if (heightFrame !== undefined) return
      heightFrame = window.requestAnimationFrame(resizeFrame)
    }

    const synchronizeFrame = () => {
      const frameDocument = frame.contentDocument
      if (!frameDocument?.body) return

      if (frameDocument !== observedDocument) {
        observer?.disconnect()
        observedDocument = frameDocument
        observer = new ResizeObserver(scheduleResize)
        observer.observe(frameDocument.documentElement)
      }

      if (!frameDocument.getElementById('inline-decrypt-styles')) {
        const inlineStyles = document.createElement('style')
        inlineStyles.id = 'inline-decrypt-styles'
        inlineStyles.textContent = `
          html { background: var(--field); }
          html, body { height: auto; min-height: 0; }
          body { max-width: none; padding: 0; }
          h1, p.lead, footer { display: none; }
          label { margin: 1rem 0 .35rem; }
          body > label:first-of-type { margin-top: 0; }
          textarea { line-height: 1.45; }
          .row { gap: .65rem; }
          #status { margin-top: 1rem; }
          #status:empty { margin-top: 0; min-height: 0; }
          #out { margin-top: .75rem; }
        `
        frameDocument.head.append(inlineStyles)
      }

      scheduleResize()
    }

    frame.addEventListener('load', synchronizeFrame)
    synchronizeFrame()

    return () => {
      frame.removeEventListener('load', synchronizeFrame)
      observer?.disconnect()
      if (heightFrame !== undefined) window.cancelAnimationFrame(heightFrame)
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
