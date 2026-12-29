import { useState } from 'react'
import { Download } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type Project, hasModel } from './data'
import { saveText } from './download'

const housing = 'industrial-bearing-housing'
const source = 'https://sirtrux-design.siraddeen.in/projects/' + housing
const checks = [
  ['Completed native operations', '37/37'],
  ['CAD execution only', '47.44 s'],
  ['Entity count', '1 AcDb3dSolid'],
  ['Measured volume', '1,758,367.778 mm³'],
  ['Bounding envelope', '250 × 120 × 168 mm'],
]
const limits =
  'Execution time excludes project preparation and delivery. The volume was measured in AutoCAD without an independent analytical check. Material, fits, tolerances and load requirements were unspecified. No structural, fatigue or manufacturing validation or certification.'
const provenance = 'SIR-MECH-002 · Independent AutoCAD 2026 study · Reported native measurements'
function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className="checks">
      {rows.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
function Save({ name, lines }: { name: string; lines: string[] }) {
  return (
    <button className="button" onClick={() => saveText(name, lines.join('\n'))}>
      <Download size={16} />
      Save evidence summary
    </button>
  )
}
const lines = (rows: string[][]) => rows.map(([key, value]) => key + ' — ' + value)
export function NativeStudy({ inCatalogue }: { inCatalogue: boolean }) {
  return (
    <section className="wrap native-study">
      <div>
        <p className="signature">Native CAD / Independent study</p>
        <h2>Industrial pedestal bearing housing</h2>
        <p>
          One AutoCAD solid with a horizontal shaft bore, reinforcement ribs, annular bosses and four
          mounting holes.
        </p>
        {inCatalogue ? (
          <Link className="index-link" to={'/projects/' + housing}>
            Inspect case study →
          </Link>
        ) : (
          <a className="index-link" href={source}>
            Read the public case study ↗
          </a>
        )}
      </div>
      <div>
        <p className="signature">SIR-MECH-002 / Reported results</p>
        <Rows rows={checks} />
        <p className="caveat">{limits}</p>
        <Save
          name="SIR-MECH-002"
          lines={[provenance, 'Industrial pedestal bearing housing', ...lines(checks), limits, source]}
        />
      </div>
    </section>
  )
}

export default function Evidence({ project: p }: { project: Project }) {
  const [samples, show] = useState<string[][]>([])
  const [status, setStatus] = useState('')
  const inspect = async () => {
    setStatus('Reading mesh…')
    try {
      const { sampleFlange } = await import('./mesh-check')
      show(sampleFlange())
      setStatus('')
    } catch {
      setStatus('Mesh unavailable. Try again.')
    }
  }
  const method =
    'Doubled vertex radii about the central axis and six nominal bolt axes, rounded to 0.01 mm. The bevel narrows the mesh opening behind the face. Resolve this difference before relying on the model.'
  const demo = p.source === 'fixture'
  const native =
    !demo &&
    p.slug === housing &&
    p.title === 'Industrial Pedestal Bearing Housing' &&
    p.software.includes('AutoCAD')
  const flange =
    demo &&
    p.slug === 'mechanical-flange' &&
    p.fixture === 'flange' &&
    p.drawing === '/drawings/flange.svg'
  const label = native
    ? provenance
    : demo
      ? 'Procedural example · Illustrative dimensions'
      : 'Independent portfolio study · Published project data'
  const items = [
    hasModel(p) && 'Interactive visualization',
    p.drawing && 'Drawing',
    p.pdf && 'PDF',
    p.comparison && 'Comparison',
    p.caseStudy && 'Case report',
    p.verification && 'Verification report',
    (p.image || p.gallery?.length) && 'Project imagery',
  ].filter(Boolean)
  const specs = Object.entries(p.specifications ?? {})
  const rows = native ? checks : specs
  const basis = native
    ? 'Public AutoCAD report. The web mesh is for visualization only.'
    : flange
      ? 'Nominal values from the fixture catalogue and dimensioned front view. Six Ø12 mm holes on a Ø110 mm pitch circle.'
      : demo
        ? 'Values describe the browser fixture. No native measurement is implied.'
        : 'Values are displayed as published, with the original units where supplied. No independent remeasurement.'
  const caution = native
    ? limits
    : demo
      ? 'Illustrative only. Tolerances and fit are unverified. Do not use the mesh for fabrication.'
      : 'A preview does not establish manufacturing readiness. Confirm source files, tolerances and acceptance checks separately.'
  const overview = [
    ['Study brief', p.summary],
    ['Source', demo ? 'Procedural geometry / ' + p.title : p.software],
    ['Available to review', items.join(' · ') || 'Project description'],
    ['Catalogue date', p.date],
    ['File revision', p.specifications?.Revision || 'Unspecified'],
  ]
  return (
    <section className="dossier">
      <div>
        <p className="signature">Engineering evidence</p>
        <h2>Review record</h2>
        <p className="origin">{label}</p>
        <Rows rows={overview} />
        <div className="actions">
          <Save
            name={p.slug + '-evidence'}
            lines={[
              p.title,
              label,
              ...lines(overview),
              basis,
              ...lines(rows),
              ...(native ? lines(specs) : []),
              ...(samples.length
                ? [
                    'Fixture mesh check / mm',
                    'Feature | Drawing | Mesh | Change',
                    ...samples.map((row) => row.join(' | ')),
                    method,
                  ]
                : []),
              caution,
              ...(native ? [source] : []),
            ]}
          />
          {p.caseStudy && (
            <a
              className="index-link"
              href="#technical-report"
              onClick={() => {
                const report = document.querySelector<HTMLDetailsElement>('#technical-report')
                if (report) report.open = true
              }}
            >
              Full report ↓
            </a>
          )}
        </div>
      </div>
      <div>
        <h3>{native ? 'Native geometry checks' : 'Technical specifications'}</h3>
        {rows.length ? (
          <Rows rows={rows} />
        ) : (
          <p>No structured measurements published for this study.</p>
        )}
        {native && specs.length > 0 && (
          <>
            <h3>Additional catalogue fields</h3>
            <Rows rows={specs} />
          </>
        )}
        <p>{basis}</p>
        {flange && (
          <div className="mesh-check">
            <h3>Drawing vs. display mesh</h3>
            <p>
              The Ø12 callout describes the face opening. Check the narrowest part of the bevel against
              it.
            </p>
            {samples.length ? (
              <>
                <table>
                  <caption>Sampled dimensions in mm</caption>
                  <thead>
                    <tr>
                      {['Feature', 'Drawing', 'Mesh', 'Change'].map((v) => (
                        <th key={v}>{v}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {samples.map(([label, drawing, mesh, delta]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        <td>{drawing}</td>
                        <td>{mesh}</td>
                        <td className={delta !== '0.00' ? 'changed' : ''}>{delta}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="caveat">{method} This check is included in the saved summary.</p>
              </>
            ) : (
              <button className="button" onClick={inspect}>
                Run mesh check
              </button>
            )}
            <span role="status">{status}</span>
          </div>
        )}
        <p className="caveat">{caution}</p>
        <div className="evidence-links">
          {p.drawing && <a href={p.drawing}>Open drawing ↗</a>}
          {p.pdf && <a href={p.pdf}>Open PDF ↗</a>}
          {p.verification && <a href={p.verification}>Verification report ↗</a>}
          {native && <a href={source}>Public source ↗</a>}
        </div>
      </div>
    </section>
  )
}
