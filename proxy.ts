import { NextRequest, NextResponse } from 'next/server'
import { acceptsMarkdown, markdownPagePaths } from './lib/markdown-negotiation'

function buildContentSecurityPolicy(nonce: string) {
  const isDevelopment = process.env.NODE_ENV === 'development'
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDevelopment ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'nonce-${nonce}'`,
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
  ]
  if (!isDevelopment) directives.push('upgrade-insecure-requests')
  return directives.join('; ')
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    (markdownPagePaths as readonly string[]).includes(pathname) &&
    acceptsMarkdown(request.headers.get('accept'))
  ) {
    const url = request.nextUrl.clone()
    url.pathname = '/api/markdown'
    url.search = ''
    const headers = new Headers(request.headers)
    headers.set('x-markdown-page-path', pathname)
    return NextResponse.rewrite(url, { request: { headers } })
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const contentSecurityPolicy = buildContentSecurityPolicy(nonce)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', contentSecurityPolicy)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', contentSecurityPolicy)
  response.headers.set('Vary', 'Accept, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch')
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|downloads|.*\\..*).*)'],
}
