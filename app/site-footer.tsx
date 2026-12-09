import Link from 'next/link'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-links">
        <Link href="/">death.box · XRPL memo toolkit</Link>
        <Link href="/decrypt">Decrypt</Link>
        <Link href="/spec">Spec</Link>
        <Link href="/#how-it-works">How it works</Link>
        <Link href="/security">Security</Link>
      </div>
      <p>Open format. Your messages stay readable even without this website.</p>
    </footer>
  )
}
