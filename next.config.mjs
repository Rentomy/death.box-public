/** @type {import('next').NextConfig} */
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
      source: '/:path(decrypt|spec)?',
      headers: [
        { key: 'Vary', value: 'Accept, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch' },
        { key: 'Cache-Control', value: 'private, no-store' },
      ],
    }, {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy-Report-Only', value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://xrplcluster.com wss://xrplcluster.com https://livenet.xrpl.org; font-src 'self' data:;" },
      ],
    }]
  },
}

export default nextConfig
