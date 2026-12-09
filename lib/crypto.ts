const MEMO_PREFIX = 'death.box:v1:'

export type Payload = { message: string }

export function bytesToBase64(bytes: Uint8Array) {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

export function base64ToBytes(value: string) {
  const binary = atob(value.trim())
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function hexToUtf8(hex: string) {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return new TextDecoder().decode(bytes)
}

export function decodeMemoText(value: string) {
  const normalized = value.trim()
  const withoutPrefix = normalized.startsWith(MEMO_PREFIX) ? normalized.slice(MEMO_PREFIX.length) : normalized
  const compact = withoutPrefix.replace(/\s/g, '')
  const isHex = compact.length % 2 === 0 && /^[0-9a-f]+$/i.test(compact)
  const decoded = isHex ? hexToUtf8(compact) : compact
  const payload = decoded.startsWith(MEMO_PREFIX) ? decoded.slice(MEMO_PREFIX.length) : decoded
  return base64ToBytes(payload)
}

async function deriveKey(passphrase: string, salt: Uint8Array, usage: KeyUsage) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, [usage])
}

export async function encryptPayload(passphrase: string, plaintext: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(passphrase, salt, 'encrypt')
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext))
  const combined = new Uint8Array(28 + cipher.byteLength)
  combined.set(salt)
  combined.set(iv, 16)
  combined.set(new Uint8Array(cipher), 28)
  return `${MEMO_PREFIX}${bytesToBase64(combined)}`
}

export async function decryptPayload(passphrase: string, combined: Uint8Array): Promise<Payload> {
  if (combined.length < 29) throw new Error('Memo too short / wrong format.')
  const key = await deriveKey(passphrase, combined.slice(0, 16), 'decrypt')
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: combined.slice(16, 28) }, key, combined.slice(28))
  return JSON.parse(new TextDecoder().decode(plain))
}
