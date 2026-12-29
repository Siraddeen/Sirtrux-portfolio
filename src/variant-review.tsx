import { useState } from 'react'
import type { Dimensions } from './flange'
import { deltaRows, reviewHash } from './variant'
import { saveText } from './download'
export default function VariantReview({
  base,
  current,
  pin,
  swap,
  open,
}: {
  base: Dimensions
  current: Dimensions
  pin: () => void
  swap: () => void
  open: boolean
}) {
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState('')
  const [manual, setManual] = useState(false)
  const rows = deltaRows(base, current)
  const url = window.location.origin + '/' + reviewHash(base, current)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(url)
      setManual(false)
    } catch {
      setManual(true)
    }
  }
  return (
    <details className="variant" open={open}>
      <summary>
        Compare dimensions <span>{rows.filter((r) => r[1] !== r[2]).length} changed</span>
      </summary>
      <p>
        Set the current flange as your reference, then adjust the sliders above. Swap to inspect either
        version.
      </p>
      <table>
        <thead>
          <tr>
            {['F–01', 'Reference', 'Current', 'Change'].map((v) => (
              <th key={v}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, a, b, delta]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{a}</td>
              <td>{b}</td>
              <td className={a !== b ? 'changed' : ''}>{delta}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="review-tools">
        <button onClick={pin}>Set reference</button>
        <button onClick={swap}>Swap versions</button>
        <button onClick={copy}>{copied === url ? 'Link copied' : 'Copy demo link'}</button>
      </div>
      {manual && (
        <input readOnly aria-label="Demo link" value={url} onFocus={(e) => e.target.select()} />
      )}
      <p>
        {local ? 'Local link works on this computer only. ' : ''}The link contains only the two sets of
        demo dimensions.
      </p>
      <label>
        Review note (local only)
        <textarea
          rows={2}
          maxLength={500}
          placeholder="What should change or be confirmed?"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <button
        className="index-link"
        onClick={() =>
          saveText(
            'F-01-comparison',
            [
              'F-01 / Procedural flange comparison',
              'Illustrative geometry only. No tolerance or production validation.',
              'Parameter | Reference | Current | Change',
              ...rows.map((row) => row.join(' | ')),
              'Note: ' + note,
              url,
            ].join('\n'),
          )
        }
      >
        Save comparison and note ↓
      </button>
    </details>
  )
}
