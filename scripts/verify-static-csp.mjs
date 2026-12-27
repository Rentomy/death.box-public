import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const pages = ['index.html', 'decrypt.html', 'security.html', 'spec.html']
const config = readFileSync(new URL('../next.config.mjs', import.meta.url), 'utf8')

if (/nonce-|strict-dynamic|unsafe-eval/.test(config) || /unsafe-inline/.test(config.slice(config.indexOf('const appCsp')))) {
  throw new Error('The application CSP must not use nonces, strict-dynamic, unsafe-inline, or unsafe-eval.')
}

for (const page of pages) {
  const html = readFileSync(new URL(`../.next/server/app/${page}`, import.meta.url), 'utf8')
  const scripts = html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)

  for (const [, content] of scripts) {
    const hash = createHash('sha256').update(content).digest('base64')
    if (!config.includes(`'${hash}'`)) {
      throw new Error(`Missing CSP hash for inline script in ${page}. Update the appCsp script-src in next.config.mjs.`)
    }
  }

  if (/\sstyle=(?:"[^"]*"|'[^']*')/.test(html)) {
    throw new Error(`Unexpected inline style in ${page}; keep the application style-src policy static-compatible.`)
  }
}

console.log('Static CSP hashes verified for /, /decrypt, /security, and /spec.')
