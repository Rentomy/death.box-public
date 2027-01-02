import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { markdownPagePaths } from '../../../lib/markdown-negotiation'
import { markdownPages } from '../../../lib/markdown-pages'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const path = request.headers.get('x-markdown-page-path') ?? new URL(request.url).searchParams.get('path')
  if (!path || !markdownPagePaths.some((page) => page === path)) {
    return new Response('Not found', { status: 404 })
  }

  try {
    const markdown = path === '/spec'
      ? await readFile(join(process.cwd(), 'public/downloads/SPEC.md'), 'utf8')
      : markdownPages[path as keyof typeof markdownPages]
    return new Response(markdown, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'private, no-store',
        'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        Vary: 'Accept',
      },
    })
  } catch {
    return new Response('Page could not be converted', { status: 502 })
  }
}
