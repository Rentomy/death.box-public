/** @type {import('next').NextConfig} */
const offlineToolCsp = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
const embeddedOfflineToolCsp = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"

const nextConfig = {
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
    }]
  },
}

export default nextConfig
