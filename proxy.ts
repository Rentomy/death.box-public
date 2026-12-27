import { NextRequest, NextResponse } from 'next/server'
import { acceptsMarkdown, markdownPagePaths } from './lib/markdown-negotiation'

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

  const response = NextResponse.next()
  response.headers.set('Vary', 'Accept, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch')
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|downloads|.*\\..*).*)'],
}
