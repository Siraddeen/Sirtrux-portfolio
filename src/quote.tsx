import { useState } from 'react'
import { Mail } from 'lucide-react'
export default function Quote({ email, description }: { email: string; description?: string }) {
  const [input, setInput] = useState('Dimensioned DWG')
  const [output, setOutput] = useState('Editable CATIA V5 part')
  const [notes, setNotes] = useState('')
  const draft = [
    'Hello Siraddeen,',
    '',
    'I’d like a quote for mechanical CAD work.',
    'Input: ' + input,
    'Output: ' + output,
    notes.trim(),
    '',
    'Please confirm the scope, fee and timing.',
  ].join('\n')
  return (
    <section className="wrap page quote">
      <div>
        <p className="signature">Remote mechanical CAD</p>
        <h1>Request a quote</h1>
        <p className="lead">
          {description ||
            'Start with a non-confidential example. I’ll review the dimensions and flag missing information before we agree on a fee and schedule.'}
        </p>
        <aside className="pilot">
          <p className="signature">Fixed-scope pilot</p>
          <h2>
            US $400 <small>/ 10 days</small>
          </h2>
          <p>Up to four related simple DWG profiles converted to CATIA V5, with one agreed revision.</p>
          <a
            className="index-link"
            href="https://www.cadcrowd.com/service/4844-convert-2d-drawings-catia-v5"
          >
            Review scope on CAD Crowd ↗
          </a>
        </aside>
      </div>
      <div className="composer">
        <h2>Prepare a brief</h2>
        <label>
          What do you have?
          <select value={input} onChange={(e) => setInput(e.target.value)}>
            <option>Dimensioned DWG</option>
            <option>Dimensioned PDF</option>
            <option>Other reference for review</option>
          </select>
        </label>
        <label>
          What do you need?
          <select value={output} onChange={(e) => setOutput(e.target.value)}>
            <option>Editable CATIA V5 part</option>
            <option>AutoCAD drawing</option>
            <option>Geometry review</option>
            <option>Help defining the scope</option>
          </select>
        </label>
        <label>
          Project details
          <textarea
            rows={4}
            maxLength={400}
            placeholder="Part count, units, critical dimensions, revision needs and target date"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        <p>
          These details stay on this page until you open your email app. Review the draft and attach any
          non-confidential files there.
        </p>
        <a
          className="button primary"
          href={
            'mailto:' + email + '?subject=Mechanical%20CAD%20quote&body=' + encodeURIComponent(draft)
          }
        >
          <Mail size={16} />
          Open email draft
        </a>
        <a className="direct" href={'mailto:' + email}>
          {email}
        </a>
      </div>
    </section>
  )
}
