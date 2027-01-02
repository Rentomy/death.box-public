'use client'

import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { Client, isValidAddress } from 'xrpl'
import { decodeMemoText, decryptPayload } from '@/lib/crypto'

const XRPL_URL = 'wss://xrplcluster.com'
const MEMO_PREFIX = 'death.box:v1:'

function isDeathboxMemoData(value: string) {
  const normalized = value.trim()
  if (normalized.startsWith(MEMO_PREFIX)) return true
  if (!/^(?:[\da-f]{2})+$/i.test(normalized)) return false

  try {
    const bytes = new Uint8Array(normalized.match(/.{2}/g)?.map((pair) => Number.parseInt(pair, 16)) ?? [])
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).startsWith(MEMO_PREFIX)
  } catch {
    return false
  }
}

type DecryptedMessage = {
  hash: string
  date: string
  message: string
}

function formatLedgerDate(date?: number) {
  return date === undefined ? 'Date unavailable' : new Date((date + 946684800) * 1000).toLocaleString()
}

function preventSubmitDuringComposition(event: KeyboardEvent<HTMLInputElement>) {
  if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
}

export default function AddressLookup() {
  const [address, setAddress] = useState('')
  const [passphrase, setPassphrase] = useState('')
  const [messages, setMessages] = useState<DecryptedMessage[]>([])
  const [marker, setMarker] = useState<unknown>(null)
  const [status, setStatus] = useState('Enter the destination address and message passphrase to search the ledger.')
  const [isError, setIsError] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  function clearPreviousSearch() {
    setMessages([])
    setMarker(null)
    setIsError(false)
    setStatus('Enter the destination address and message passphrase to search the ledger.')
  }

  async function searchLedger(older = false) {
    if (isSearching) return
    const destination = address.trim()
    if (!isValidAddress(destination)) {
      setIsError(true)
      setStatus('Enter a valid XRPL destination address.')
      return
    }
    if (!passphrase) {
      setIsError(true)
      setStatus('Enter the message passphrase to decrypt matching memos.')
      return
    }

    if (!older) {
      setMessages([])
      setMarker(null)
    }

    setIsSearching(true)
    setIsError(false)
    setStatus(older ? 'Searching older transactions…' : 'Reading destination transaction history…')

    const client = new Client(XRPL_URL)
    let connected = false

    try {
      await client.connect()
      connected = true
      const response = await client.request({
        command: 'account_tx',
        account: destination,
        ledger_index_min: -1,
        ledger_index_max: -1,
        limit: 100,
        api_version: 1,
        ...(older && marker ? { marker: marker as never } : {}),
      })
      const found: DecryptedMessage[] = []

      for (const entry of response.result.transactions ?? []) {
        const transaction = entry.tx_json ?? entry.tx
        if (transaction?.TransactionType !== 'Payment' || transaction.Destination !== destination) continue

        for (const { Memo: memo } of transaction.Memos ?? []) {
          if (!memo?.MemoData || memo.MemoData.length > 20_000 || !isDeathboxMemoData(memo.MemoData)) continue

          try {
            const payload = await decryptPayload(passphrase, decodeMemoText(memo.MemoData))
            if (typeof payload.message !== 'string') continue
            found.push({
              message: payload.message,
              date: formatLedgerDate(transaction.date),
              hash: transaction.hash || entry.hash || '(unknown)',
            })
          } catch {
            // Ignore unrelated or undecryptable ledger memos.
          }
        }
      }

      const nextMarker = response.result.marker ?? null
      const total = (older ? messages.length : 0) + found.length
      setMessages((previous) => older ? [...previous, ...found] : found)
      setMarker(nextMarker)
      setIsError(false)
      setStatus(nextMarker
        ? `${total} matching message${total === 1 ? '' : 's'} found so far. Search older transactions to continue.`
        : total
          ? `${total} matching message${total === 1 ? '' : 's'} found. Reached the beginning of the available history.`
          : 'No matching messages found for this address and passphrase.')
    } catch (error) {
      const noAccountHistory = error instanceof Error && /actNotFound|accountNotFound/i.test(error.message)
      setIsError(true)
      setStatus(noAccountHistory
        ? 'No XRPL transaction history was found for this address.'
        : 'Unable to read the XRPL ledger right now. Please try again.')
    } finally {
      if (connected) await client.disconnect().catch(() => undefined)
      setIsSearching(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void searchLedger()
  }

  return (
    <section className="address-lookup panel" aria-labelledby="address-lookup-heading">
      <h2 id="address-lookup-heading">Find messages by destination address</h2>
      <p className="panel-description">The destination address is queried directly on the public XRPL. Matching messages are decrypted in this browser; your passphrase never leaves it.</p>
      <form onSubmit={handleSubmit} aria-busy={isSearching}>
        <div className="field">
          <label htmlFor="lookup-address">Destination address</label>
          <input
            id="lookup-address"
            name="destination"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="r..."
            value={address}
            onChange={(event) => { setAddress(event.target.value); clearPreviousSearch() }}
            disabled={isSearching}
            onKeyDown={preventSubmitDuringComposition}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="lookup-passphrase">Message passphrase</label>
          <input
            id="lookup-passphrase"
            name="message-passphrase"
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={passphrase}
            onChange={(event) => { setPassphrase(event.target.value); clearPreviousSearch() }}
            disabled={isSearching}
            onKeyDown={preventSubmitDuringComposition}
            required
          />
        </div>
        <div className="actions">
          <button className="primary" type="submit" disabled={isSearching}>
            {isSearching ? 'Searching…' : 'Find and decrypt'}
          </button>
        </div>
      </form>
      <p className={`status${isError ? ' status-error' : ''}`} role={isError ? 'alert' : 'status'} aria-live={isError ? 'assertive' : 'polite'}>
        {status}
      </p>
      {messages.length > 0 && (
        <div className="lookup-results" aria-labelledby="lookup-results-heading">
          <h3 id="lookup-results-heading" className="lookup-results-title">Decrypted messages</h3>
          {messages.map((item, index) => (
            <article className="result-box" key={`${item.hash}-${index}`}>
              <p className="lookup-message">{item.message}</p>
              <p className="lookup-meta">
                <time>{item.date}</time>
                {' · '}
                <a href={`https://livenet.xrpl.org/transactions/${encodeURIComponent(item.hash)}`} target="_blank" rel="noreferrer">View transaction</a>
              </p>
            </article>
          ))}
        </div>
      )}
      {marker !== null && (
        <button className="secondary more-results" type="button" onClick={() => void searchLedger(true)} disabled={isSearching}>
          {isSearching ? 'Searching…' : 'Search older transactions'}
        </button>
      )}
    </section>
  )
}
