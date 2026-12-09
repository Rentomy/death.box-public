# death.box

An open toolkit for storing encrypted messages as memos on the XRP Ledger. Messages are encrypted and decrypted in the browser; the server submits encrypted memos to the ledger. There is no login or account.

This repository is a public snapshot of the application. The [memo format specification](public/deathbox-memo-format.md) and [standalone decrypt tool](public/deathbox-decrypt.html) make it possible to read messages without the website.

## How it works

1. A message is encrypted in the browser using a passphrase.
2. The application submits the encrypted memo in an XRP Ledger payment.
3. Someone with the memo and passphrase can decrypt it in the browser or using the standalone tool.

Version 1 uses AES-256-GCM and PBKDF2 with SHA-256. See the [format specification](public/deathbox-memo-format.md) for the complete layout and a test vector.

**Important:** The ledger is public: transaction metadata, including addresses, is visible even though the message is encrypted. Use a strong passphrase and share it securely. There is no passphrase recovery.

## Run locally

Requires Node.js 20.9 or newer and pnpm.

```sh
pnpm install
pnpm dev
```

Open `http://localhost:3000`. The website and browser-side tools can be explored without configuring the sending service.

### Sending configuration

To enable memo submission, configure these server-side environment variables in `.env.local` or your hosting provider:

| Variable | Purpose |
| --- | --- |
| `DEATHBOX_MEMO_WALLET_SEED` | Seed of the funded XRPL account that signs and pays for memo transactions. |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint used for rate limiting. |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token used for rate limiting. |

Keep the wallet seed and Redis token secret; never commit them. Sending fails closed if the rate-limit service is unavailable. The configured XRPL endpoint connects to **mainnet**: submissions use real XRP and create public, permanent ledger transactions. Use only a wallet and destination you control when testing.

## Project layout

- `app/` — Next.js pages and API routes
- `lib/crypto.ts` — browser encryption and decryption helpers
- `public/deathbox-memo-format.md` — memo format specification
- `public/deathbox-decrypt.html` — standalone decrypt tool

## Security

Please report vulnerabilities privately to [mail@death.box](mailto:mail@death.box). See the [security policy](https://www.death.box/security) for scope and reporting guidance. Never share passphrases or private keys in a report.

## License

[MIT](LICENSE)
