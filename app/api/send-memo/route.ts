import { NextResponse } from 'next/server'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { Client, Wallet, isValidAddress } from 'xrpl'
const XRPL_URL = 'wss://xrplcluster.com'
const RATE_LIMIT = 5
const RATE_WINDOW = '1 m'

function createRateLimiter() {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Rate limit service is not configured.')
  return new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(RATE_LIMIT, RATE_WINDOW), prefix: 'deathbox:send-memo' })
}
const MEMO_PREFIX = 'death.box:v1:'
const MIN_MEMO_AMOUNT_DROPS = '1'
const MAX_MEMO_LENGTH = 10000
const MAX_CIPHERTEXT_BYTES = 7500
const MIN_CIPHERTEXT_BYTES = 29
const BASE64_CIPHERTEXT_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/
const MAX_DESTINATION_LENGTH = 35
const MAX_REQUEST_BODY_BYTES = 20_000

function getTrustedOrigins(requestUrl: URL) {
  const origins = new Set([requestUrl.origin])
  for (const value of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (!value) continue
    const normalized = value.startsWith('http') ? value : `https://${value}`
    try {
      origins.add(new URL(normalized).origin)
    } catch {
      // Ignore malformed deployment metadata.
    }
  }
  return origins
}

function noStoreJson(body: { error: string }, status: number, extraHeaders?: Record<string, string>) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...extraHeaders } })
}

function toHex(value: string) {
  return Array.from(new TextEncoder().encode(value), (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase()
}

function isValidCiphertext(value: string) {
  if (!value.startsWith(MEMO_PREFIX)) return false
  const encoded = value.slice(MEMO_PREFIX.length)
  if (encoded.length === 0 || encoded.length % 4 !== 0 || !BASE64_CIPHERTEXT_PATTERN.test(encoded)) return false
  const bytes = Buffer.from(encoded, 'base64')
  if (bytes.length < MIN_CIPHERTEXT_BYTES || bytes.length > MAX_CIPHERTEXT_BYTES) return false
  return bytes.toString('base64') === encoded
}

function getClientKey(request: Request) {
  const forwarded = request.headers.get('x-vercel-forwarded-for') ?? request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for') ?? ''
  const first = forwarded.split(',')[0]?.trim() ?? ''
  return first.slice(0, 64) || 'unknown'
}

export async function POST(request: Request) {
  let client: Client | null = null

  try {
    const origin = request.headers.get('origin')
    const referer = request.headers.get('referer')
    const requestUrl = new URL(request.url)
    let refererOrigin = ''
    try {
      refererOrigin = referer ? new URL(referer).origin : ''
    } catch {
      refererOrigin = ''
    }
    const trustedOrigins = getTrustedOrigins(requestUrl)
    const sameOrigin = origin ? trustedOrigins.has(origin) : trustedOrigins.has(refererOrigin)
    if (!sameOrigin) return noStoreJson({ error: 'Cross-origin requests are not allowed.' }, 403)

    const clientKey = getClientKey(request)
    let rateLimitResult
    try {
      rateLimitResult = await createRateLimiter().limit(clientKey)
    } catch {
      return noStoreJson({ error: 'Sending is temporarily unavailable.' }, 503)
    }
    if (!rateLimitResult.success) {
      const retryAfter = Math.max(1, Math.ceil((rateLimitResult.reset - Date.now()) / 1000))
      return noStoreJson({ error: 'Too many requests. Please try again shortly.' }, 429, { 'Retry-After': String(retryAfter) })
    }

    if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') return noStoreJson({ error: 'Content-Type must be application/json.' }, 415)
    const contentLengthHeader = request.headers.get('content-length')
    const contentLength = contentLengthHeader ? Number(contentLengthHeader) : 0
    if (!Number.isFinite(contentLength) || contentLength > MAX_REQUEST_BODY_BYTES) return noStoreJson({ error: 'Request is too large.' }, 413)
    let body: unknown
    try {
      const rawBody = await request.text()
      if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BODY_BYTES) return noStoreJson({ error: 'Request is too large.' }, 413)
      body = JSON.parse(rawBody)
    } catch {
      return noStoreJson({ error: 'Invalid JSON body.' }, 400)
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return noStoreJson({ error: 'Invalid request body.' }, 400)
    const bodyRecord = body as Record<string, unknown>
    const allowedFields = new Set(['destination', 'ciphertext'])
    if (Object.keys(bodyRecord).some((key) => !allowedFields.has(key))) return noStoreJson({ error: 'Invalid request body.' }, 400)
    const { destination: rawDestination, ciphertext: rawCiphertext } = bodyRecord
    const destination = typeof rawDestination === 'string' ? rawDestination.trim() : ''
    const ciphertext = typeof rawCiphertext === 'string' ? rawCiphertext.trim() : ''

    if (destination.length > MAX_DESTINATION_LENGTH || !isValidAddress(destination)) return NextResponse.json({ error: 'Invalid XRPL destination address.' }, { status: 400 })
    if (ciphertext.length > MAX_MEMO_LENGTH) return NextResponse.json({ error: 'Memo is too large.' }, { status: 400 })
    if (!isValidCiphertext(ciphertext)) return NextResponse.json({ error: 'Invalid death.box memo format.' }, { status: 400 })

    const seed = process.env.DEATHBOX_MEMO_WALLET_SEED
    if (!seed) throw new Error('Wallet server configuration is missing.')
    let wallet: Wallet
    try {
      wallet = Wallet.fromSeed(seed)
    } catch {
      throw new Error('Wallet server configuration is invalid.')
    }
    if (wallet.address === destination) return NextResponse.json({ error: 'Destination cannot be the memo wallet.' }, { status: 400 })

    client = new Client(XRPL_URL, { connectionTimeout: 10_000, timeout: 20_000 })
    await client.connect()
    const prepared = await client.autofill({
      TransactionType: 'Payment',
      Account: wallet.address,
      Destination: destination,
      Amount: MIN_MEMO_AMOUNT_DROPS,
      Memos: [{ Memo: { MemoFormat: toHex('text/plain'), MemoType: toHex('deathbox-private-message-v1'), MemoData: toHex(ciphertext) } }],
    })
    const signed = wallet.sign(prepared)
    const result = await client.submitAndWait(signed.tx_blob)
    if (result.result.meta && typeof result.result.meta !== 'string' && result.result.meta.TransactionResult !== 'tesSUCCESS') {
      throw new Error(`XRPL rejected the transaction: ${result.result.meta.TransactionResult}`)
    }

    return NextResponse.json({ hash: result.result.hash, account: wallet.address, amount: MIN_MEMO_AMOUNT_DROPS })
  } catch (error) {
    console.error('[v0] Memo send failed:', error)
    return NextResponse.json({ error: 'Memo sending failed. Please try again.' }, { status: 500 })
  } finally {
    if (client) await client.disconnect().catch(() => undefined)
  }
}
