export function HowItWorksContent({ showTitle = true }: { showTitle?: boolean }) {
  return (
    <>
      {showTitle && <h2>How it works</h2>}
      <p>death.box encrypts a message in the browser and publishes the ciphertext as a memo on an XRP Ledger (XRPL) payment to an address you choose. You can use your own address to keep a note for yourself, or an address belonging to another person, wallet, or entity. The message text is protected. Transaction metadata is public.</p>
      <p>You can also copy the encrypted text and share it through a conventional messaging app instead. Share the passphrase separately through a secure channel so the recipient can decrypt it.</p>

      <h2>Procedure</h2>
      <ol>
        <li><strong>Input.</strong> Enter a message and a passphrase. Use a long, random passphrase that is not used anywhere else.</li>
        <li><strong>Encryption (in the browser).</strong> A key is derived from the passphrase with PBKDF2-HMAC-SHA-256 (250,000 iterations, random 16-byte salt). The message is encrypted with AES-256-GCM using a random 12-byte IV. A new salt and IV are generated for every message.</li>
        <li><strong>Submission.</strong> The service receives only the destination address and the ciphertext. It submits an XRPL payment of 1 drop with the ciphertext attached as a memo. The death.box sender account signs the transaction and pays the network fee.</li>
        <li><strong>Retrieval.</strong> Look up transactions by recipient address, or paste the memo text. Decryption runs in the browser. The passphrase is never sent to the service.</li>
      </ol>

      <h2>What is visible on the ledger</h2>
      <div className="table-scroll" role="region" aria-label="What is visible on the ledger" tabIndex={0}>
        <table>
          <thead><tr><th>Protected</th><th>Public and permanent</th></tr></thead>
          <tbody>
            <tr><td>Message text</td><td>Ciphertext</td></tr>
            <tr><td>Passphrase (never leaves the browser)</td><td>Destination address and sender account</td></tr>
            <tr><td>–</td><td>Amount, timestamp, memo size</td></tr>
          </tbody>
        </table>
      </div>
      <aside className="how-it-works-note">XRPL transactions are public and permanent. Encryption protects the message text, not the transaction metadata.</aside>

      <h2>Notes</h2>
      <ul>
        <li>The service does not see the plaintext or the passphrase.</li>
        <li>Sender and recipient are not hidden.</li>
        <li>A lost passphrase cannot be recovered. Anyone who has both the ciphertext and the passphrase can read the message.</li>
        <li>Sending is paid by the death.box sender account (1-drop payment plus network fee).</li>
        <li>The format is open. See the <a href="/spec">Format specification</a> and the <a href="/decrypt">Decrypt tool</a> to read messages without this website.</li>
      </ul>
    </>
  )
}

export default function HowItWorksSection() {
  return (
    <details id="how-it-works" className="how-it-works">
      <summary>How it works</summary>
      <div className="how-it-works-content">
        <HowItWorksContent showTitle={false} />
      </div>
    </details>
  )
}
