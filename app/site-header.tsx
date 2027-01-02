'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/decrypt', label: 'Decrypt' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/spec', label: 'Spec' },
]

export default function SiteHeader({ onHome }: { onHome?: () => void }) {
  const pathname = usePathname()

  return (
    <header className="site-header">
      {onHome ? (
        <button className="brand" type="button" onClick={onHome} aria-label="Go to home">
          <span className="brand-logo" aria-hidden="true" />
          <span>death.box</span>
        </button>
      ) : (
        <Link className="brand" href="/">
          <span className="brand-logo" aria-hidden="true" />
          <span>death.box</span>
        </Link>
      )}
      <nav className="site-nav" aria-label="Main navigation">
        {navigation.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
