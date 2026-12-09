import { readdirSync } from 'node:fs'
import { join } from 'node:path'

export function getPublicPagePaths(appDirectory = join(process.cwd(), 'app')): string[] {
  const paths = new Set<string>()

  function visit(directory: string, segments: string[]) {
    const entries = readdirSync(directory, { withFileTypes: true })
    if (entries.some((entry) => entry.isFile() && /^page\.(tsx|ts|jsx|js)$/.test(entry.name))) {
      paths.add(segments.length ? `/${segments.join('/')}` : '/')
    }

    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name === 'api' || /^[._@\[]/.test(entry.name)) continue
      const group = entry.name.startsWith('(') && entry.name.endsWith(')')
      visit(join(directory, entry.name), group ? segments : [...segments, encodeURIComponent(entry.name)])
    }
  }

  visit(appDirectory, [])
  return [...paths].sort()
}
