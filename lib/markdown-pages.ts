const howItWorksBody = `death.box encrypts a message in the browser and publishes the ciphertext as a memo on an XRP Ledger (XRPL) payment to an address you choose. You can use your own address to keep a note for yourself, or an address belonging to another person, wallet, or entity. The message text is protected. Transaction metadata is public.

You can also copy the encrypted text and share it through a conventional messaging app instead. Share the passphrase separately through a secure channel so the recipient can decrypt it.

## Procedure

1. **Input.** Enter a message and a passphrase. Use a long, random passphrase that is not used anywhere else.
2. **Encryption (in the browser).** A key is derived from the passphrase with PBKDF2-HMAC-SHA-256 (250,000 iterations, random 16-byte salt). The message is encrypted with AES-256-GCM using a random 12-byte IV. A new salt and IV are generated for every message.
3. **Submission.** The service receives only the destination address and the ciphertext. It submits an XRPL payment of 1 drop with the ciphertext attached as a memo. The death.box sender account signs the transaction and pays the network fee.
4. **Retrieval.** Look up transactions by recipient address, or paste the memo text. Decryption runs in the browser. The passphrase is never sent to the service.

## What is visible on the ledger

| Protected | Public and permanent |
| --- | --- |
| Message text | Ciphertext |
| Passphrase (never leaves the browser) | Destination address and sender account |
| – | Amount, timestamp, memo size |

XRPL transactions are public and permanent. Encryption protects the message text, not the transaction metadata.

## Notes

- The service does not see the plaintext or the passphrase.
- Sender and recipient are not hidden.
- A lost passphrase cannot be recovered. Anyone who has both the ciphertext and the passphrase can read the message.
- Sending is paid by the death.box sender account (1-drop payment plus network fee).
- The format is open. See the [format specification](/spec) and the [decrypt tool](/decrypt) to read messages without this website.
`

export const markdownPages: Record<'/' | '/how-it-works' | '/decrypt', string> = {
  '/': `# Private message

Your message is encrypted in your browser and sent as a memo on the XRP Ledger. Nothing is stored here.

## How it works

${howItWorksBody}`,
  '/how-it-works': `# How it works

${howItWorksBody}`,
  '/decrypt': `# Decrypt a death.box message

Find messages sent to an XRPL address, or paste an encrypted memo below. Your passphrase stays in this browser.

## Decrypt a memo manually

Paste a memo from an XRPL transaction and decrypt it without looking up an address.

## Keep an offline copy

[Download decrypt.html](/downloads/decrypt.html)

SHA-256: 8dfbf6a2735831b168a134f686ab2ae840b8db68d98b1cb580ee130d47c2d16d

Save this file and keep it. It works offline, years from now, with any modern browser. Open it and paste the memo and passphrase. Compare the hash above after downloading to verify integrity. Read the [format specification](/spec).
`,
}
