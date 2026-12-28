import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Private message | death.box',
  description: 'Your message is encrypted in your browser and sent as a memo on the XRP Ledger. Nothing is stored here.',
  generator: 'death.box',
  icons: {
    icon: [{ url: '/dbx-logo.png', type: 'image/png', sizes: '1200x1200' }],
    shortcut: '/dbx-logo.png',
    apple: [{ url: '/dbx-logo.png', type: 'image/png', sizes: '1200x1200' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f6f4' },
    { media: '(prefers-color-scheme: dark)', color: '#141414' },
  ],
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // The CSP nonce is issued per request in proxy.ts, so each response must be rendered per request.
  await headers()

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
