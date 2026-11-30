import { useState } from 'react'

export default function Comparison({
  before,
  after,
  beforeLabel,
  afterLabel,
}: {
  before: string
  after: string
  beforeLabel: string
  afterLabel: string
}) {
  const [position, setPosition] = useState(50)
  const [split, setSplit] = useState(false)
  return (
    <section className="section">
      <div className="section-head">
        <h2>Before and after</h2>
        <button className="button" aria-pressed={split} onClick={() => setSplit(!split)}>
          {split ? 'Side by side' : 'Image overlay'}
        </button>
      </div>
      <div className={split ? 'compare split' : 'compare'}>
        <figure>
          <img src={before} alt={beforeLabel} loading="lazy" />
          <figcaption>{beforeLabel}</figcaption>
        </figure>
        <figure style={split ? undefined : { clipPath: 'inset(0 0 0 ' + position + '%)' }}>
          <img src={after} alt={afterLabel} loading="lazy" />
          <figcaption>{afterLabel}</figcaption>
        </figure>
        {!split && <div className="split-line" style={{ left: position + '%' }} />}
      </div>
      {!split && (
        <label className="comparison-control">
          Comparison position{' '}
          <input type="range" value={position} onChange={(e) => setPosition(Number(e.target.value))} />
        </label>
      )}
    </section>
  )
}
