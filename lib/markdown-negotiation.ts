export const markdownPagePaths = ['/', '/decrypt', '/how-it-works', '/spec'] as const

export function acceptsMarkdown(accept: string | null): boolean {
  if (!accept) return false
  return accept.split(',').some((range) => {
    const [mediaType, ...parameters] = range.split(';').map((part) => part.trim().toLowerCase())
    if (mediaType !== 'text/markdown') return false
    const quality = parameters.find((parameter) => parameter.startsWith('q='))
    if (!quality) return true
    const value = Number(quality.slice(2))
    return Number.isFinite(value) && value > 0 && value <= 1
  })
}
