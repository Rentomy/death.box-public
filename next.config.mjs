import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** @type {import('next').NextConfig} */
const offlineToolCsp = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
const embeddedOfflineToolCsp = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"
const staticPageScriptHashes = [
  '3gJ3+uMixsm9y+0BKAK1TPtCgppCN+WNcKrNykEY+cQ=',
  'OBTN3RiyCV4Bq7dFqZ5a2pAXjnCcCYeTJMO2I/LYKeo=',
  '9sKcPsv5Sw7FzZI6bm9oG84U3JclPdzfptbEEMcQq8g=',
  'FxfgHICb0XdO5N7Fe1j6EyGibLNyJ5pgCqp5JPh+SoA=',
  '+uFXd8xpnHL+2LJ/mL2rjg9x9AEgsjp48lVHtEZlk4A=',
  'ZUp1FyONnyxAt1jXNwNsxGjtwal+Y96ZkL3DRmw/Lnc=',
  'yXYvoLu+d9T+gt8GXctMnV7tN/qU7MAINQDnSWr2K34=',
  'rIlr7kmHy7Hnt3KJIouCpYKVuPvqjRNn5FXvZPnaNxE=',
  '2sWaU5z3Lllcj/av5EQcTIwXxE5yYwXWfOJ6Wiwisv0=',
  '5haH2z1rFb8pLUzl4SkM+JdlsGUqu0SZeltClEM7/EI=',
  'umSDRWNZCgK24WYDiIsZ3wfK1Fvw4OXE770AbKUIgck=',
  'RzyHBzDM7nIXEv8LUYttY0So7RcsleBF9awl4dxffhM=',
  '1NQgo2VY+pUDjw+anIIWqU8rCCoJ7hRDdjsIa0eblY0=',
  'b8mzMajwOdtG4rxSUOfMYx42aLC2TTyGh/F53HaQ6D4=',
  '4GEYbZplshl2AvmGwfZOHpqMEXIejcrN09X+T+jSpW8=',
  'xt6gm4hxCyOkIg8vtkwtkmRUNRxiMZdW0taX2ZlboZE=',
  'wr020mjj9RcLZZQB2GUWhUk/gCush3S4YNt1Z4RvTXo=',
  'QQwsiNuSm2YBX/RdeY2yNGb8D0a8JH/Q2+P85fXA5rA=',
  'KgyOtWnVg4xZxRfSQnXWp8d7sG9DTK0RksEHpqX8LWE=',
  'KYNoVS2bZhv7G3d7qKo/HvJuEmZgKUS5h2V1UZZ5gsg=',
  '6i7qAfZazAnBBARlaVsivlRmO7elYM14GqHJfbHUkgY=',
  'xxBbgQOI7Gvs8fvPoLQfrU/XbDIecdKpuvwCy8CnehA=',
  'D259Etpq/oNv88uoye/l6PV4Rr+kogW5PS82hEGYK8w=',
  'FJ6D+4BA35vX8pD7JxEmE3mQ/M5Bfzd30VhQqxnj1h0=',
  'yl9teF2Z+Pj5Nm6qoUZjafU7OuiSzcmVHMqQrOFO+8Q=',
  'KLE5SpVOdlXPePPa0rt9jH1NINiB6z/qr0L21wqB3TQ=',
  'p3npjJ01lEJT8j2QdD0r2iUeEYznEE4bPI1fr6kuqU0=',
  'RvY2pK1ShMPURik9sEw6pm94C3hYZIgyDfYlDKMM1Fs=',
]
const appCsp = [
  "default-src 'self'",
  `script-src 'self' ${staticPageScriptHashes.map((hash) => `'sha256-${hash}'`).join(' ')}`,
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://xrplcluster.com wss://xrplcluster.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  "media-src 'none'",
  "worker-src 'self'",
  ...(process.env.NODE_ENV === 'production' ? ['upgrade-insecure-requests'] : []),
].join('; ')

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? listFiles(path) : [path]
  })
}

const buildInputs = [...listFiles('app'), ...listFiles('lib'), 'package.json', 'pnpm-lock.yaml'].sort()

const nextConfig = {
  // Stable per source version so static CSP hashes remain reproducible across builds.
  generateBuildId: async () => {
    const hash = createHash('sha256')
    for (const file of buildInputs) hash.update(file).update(readFileSync(file))
    return hash.digest('hex').slice(0, 20)
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [{ source: '/how-it-works', destination: '/#how-it-works', permanent: true }]
  },
  async headers() {
    return [{
      source: '/',
      headers: [
        { key: 'Link', value: '</llms.txt>; rel="describedby"; type="text/plain", </downloads/SPEC.md>; rel="describedby"; type="text/markdown"' },
      ],
    }, {
      // /decrypt embeds this standalone tool in a same-origin iframe, so it alone keeps same-origin framing.
      source: '/downloads/decrypt.html',
      headers: [
        { key: 'Content-Security-Policy', value: embeddedOfflineToolCsp },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      ],
    }, {
      source: '/deathbox-decrypt.html',
      headers: [{ key: 'Content-Security-Policy', value: offlineToolCsp }],
    }, {
      source: '/((?!downloads/decrypt\\.html).*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
        { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
        { key: 'X-DNS-Prefetch-Control', value: 'off' },
      ],
    }, {
      source: '/((?!downloads/decrypt\\.html|deathbox-decrypt\\.html).*)',
      headers: [{ key: 'Content-Security-Policy', value: appCsp }],
    }]
  },
}

export default nextConfig
