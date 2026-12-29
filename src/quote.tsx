import { useState } from 'react'
import { Mail, Download } from 'lucide-react'
import { saveText } from './download'

const bands = ['$50–$150', '$150–$400', '$400–$2,000+']
const fields = [
  ['What do you have?', 'Input', ['Dimensioned DWG', 'Dimensioned PDF', 'Other reference for review']],
  [
    'What do you need?',
    'Deliverables',
    [
      'Editable CATIA V5 part',
      'AutoCAD drawing',
      'Geometry review',
      'Model and drawing',
      'Help defining the scope',
    ],
  ],
  ['Number of parts', 'Quantity', 'number'],
  [
    'Complexity',
    'Complexity',
    [
      'To discuss',
      'Simple profile',
      'Multi-feature part',
      'Related parts or batch',
      'Other / needs review',
    ],
  ],
  ['Drawing units', 'Units', ['To confirm', 'mm', 'cm', 'm', 'inches']],
  ['Critical tolerances', 'Tolerances', 'text'],
  ['Budget (USD)', 'Budget', ['Open to advice', ...bands, 'Separate custom quote']],
  ['Target date', 'Requested date', 'date'],
] as const
const checklist = [
  [
    'Reference',
    'You identify the current drawing revision, units and critical dimensions. I flag conflicts and record open questions.',
  ],
  [
    'First part',
    'We agree on file formats, model features, fee and revision allowance. For a batch, you review a pilot before I repeat the work.',
  ],
  [
    'Handoff',
    'I list agreed files by part and revision, record the checks in scope and mark any unresolved dimensions. You check file compatibility and confirm acceptance or send consolidated feedback.',
  ],
  [
    'Changes',
    'We agree on the cost and timing of additional parts or changed requirements before I proceed. Manufacturing approval and certification are outside this CAD scope.',
  ],
]
export default function Quote({ email, description }: { email: string; description?: string }) {
  const [answers, set] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState('')
  const [checked, tick] = useState<boolean[]>([])
  const value = (field: (typeof fields)[number]) =>
    answers[field[1]] ?? (typeof field[2] === 'string' ? '' : field[2][0])
  const invalid = Boolean(answers.Quantity && !/^[1-9]\d{0,5}$/.test(answers.Quantity))
  const draft = [
    'Hello Siraddeen,',
    '',
    'I’d like a quote for mechanical CAD work.',
    ...fields.map((field) => field[1] + ': ' + (value(field) || 'To confirm')),
    'Project details: ' + (notes.trim() || 'To discuss'),
    '',
    'Please confirm the scope, file formats, checks, revision allowance, fee and timing.',
  ].join('\n')
  return (
    <section className="wrap page quote">
      <div>
        <p className="signature">Direct inquiry / Mechanical CAD</p>
        <h1>Request a quote</h1>
        <p className="lead">
          {description ||
            'Send a non-confidential example. I’ll check the drawing and confirm the scope, price and schedule with you before work begins.'}
        </p>
        <section className="rates">
          <h2>
            Planning ranges <small>USD</small>
          </h2>
          <dl>
            {['Small paid pilot', 'Scoped parts', 'Custom or batch work'].map((label, i) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{bands[i]}</dd>
              </div>
            ))}
          </dl>
          <p>
            These ranges are non-binding. The quote depends on complexity, quantity and required checks.
            Smaller jobs typically take <strong>3–10 days</strong> after scope and source materials are
            approved. Timing is not guaranteed. Larger projects are scheduled separately.
          </p>
        </section>
        <aside className="market">
          <a
            className="index-link"
            href="https://www.cadcrowd.com/service/4844-convert-2d-drawings-catia-v5"
          >
            Optional ordering through CAD Crowd ↗
          </a>
          <p>
            That separate listing fixes the price at US $400 for up to four related simple DWG profiles
            converted to CATIA V5 in 10 days, with one agreed revision.
          </p>
        </aside>
      </div>
      <div className="composer">
        <h2>Prepare a brief</h2>
        <p>Fill in what you know. No file upload or automatic submission.</p>
        <div className="brief-fields">
          {fields.map((field) => {
            const [label, key, type] = field
            const props = {
              value: value(field),
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
                set({ ...answers, [key]: e.target.value }),
            }
            return (
              <label key={key}>
                {label}
                {typeof type === 'string' ? (
                  <input
                    {...props}
                    type={type}
                    min={type === 'number' ? 1 : undefined}
                    maxLength={80}
                    placeholder={type === 'number' ? 'e.g. 4' : 'e.g. bore ±0.02 mm'}
                  />
                ) : (
                  <select {...props}>
                    {type.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                )}
              </label>
            )
          })}
        </div>
        <label>
          Project details
          <textarea
            rows={3}
            maxLength={400}
            placeholder="Drawing revision, file versions, features and acceptance checks"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        <p>
          Details stay in this tab until you save a copy or open your email app. Attach any
          non-confidential files and review the draft before sending.
        </p>
        {invalid && <p role="alert">Enter a whole part count from 1 to 999999, or leave it blank.</p>}
        <div className="brief-actions">
          <a
            className="button primary"
            aria-disabled={invalid}
            href={
              invalid
                ? undefined
                : 'mailto:' +
                  email +
                  '?subject=Mechanical%20CAD%20quote&body=' +
                  encodeURIComponent(draft)
            }
          >
            <Mail size={16} />
            Open email draft
          </a>
          <button className="button" disabled={invalid} onClick={() => saveText('CAD-brief', draft)}>
            <Download size={16} />
            Save brief
          </button>
        </div>
        <a className="direct" href={'mailto:' + email}>
          {email}
        </a>
      </div>
      <section className="handoff" id="handoff">
        <div>
          <p className="signature">Sample delivery checklist</p>
          <h2>What we agree on</h2>
          <p>
            Mark the points you’ve discussed. The checklist is for your own records and resets on reload.
          </p>
          <button
            className="index-link"
            onClick={() =>
              saveText(
                'CAD-handoff',
                [
                  'Sample CAD handoff checklist',
                  ...checklist.map(
                    ([label, body], i) => (checked[i] ? '[x] ' : '[ ] ') + label + ' — ' + body,
                  ),
                ].join('\n\n'),
              )
            }
          >
            Save checklist ({checked.filter(Boolean).length}/4) ↓
          </button>
        </div>
        <div>
          {checklist.map(([label, body], i) => (
            <label key={label}>
              <input
                type="checkbox"
                checked={!!checked[i]}
                onChange={(e) => {
                  const next = checked.slice()
                  next[i] = e.target.checked
                  tick(next)
                }}
              />
              <span>
                <strong>{label}</strong>
                {body}
              </span>
            </label>
          ))}
        </div>
      </section>
    </section>
  )
}
