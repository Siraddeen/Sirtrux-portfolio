import { useState } from 'react'
import { benchmarkMetrics, type CmsValue } from '@sirtrux/contracts/cms'
import { useCms, useMediaUrl } from './cms'

function RecordCard({ item }: { item: CmsValue<'benchmark'> }) {
  const { successRate, speedup } = benchmarkMetrics(item)
  const report = useMediaUrl(item.sourceReport)
  const outcomes = ['successful', 'failed', 'blocked', 'skipped', 'other'] as const
  return (
    <article className="benchmark">
      <p className="eyebrow">{item.provenance === 'fixture' ? 'Development fixture' : 'Recorded run'}</p>
      <h2>{item.title}</h2>
      <p>{item.methodology}</p>
      <dl className="benchmark-facts">
        {[
          ['Run ID', item.runId],
          ['Run date', item.runDate],
          ['CAD software', item.software],
          ['Project', item.project],
          ['Framework', item.frameworkVersion],
          ['Verification', item.verification],
          ['Execution duration', item.seconds === undefined ? undefined : item.seconds + ' s'],
          ['Success rate', successRate === undefined ? undefined : successRate.toFixed(1) + '%'],
          ['Speedup', speedup === undefined ? undefined : speedup.toFixed(2) + '×'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value ?? 'Unknown'}</dd>
          </div>
        ))}
      </dl>
      {item.total !== undefined &&
        item.total > 0 &&
        outcomes.map((key) =>
          item[key] === undefined ? null : (
            <div className="bar" key={key}>
              <span>{key}</span>
              <meter min={0} max={item.total} value={item[key]} />
              <strong>{item[key]}</strong>
            </div>
          ),
        )}
      {item.limitations && <p>{item.limitations}</p>}
      {report && (
        <p>
          <a href={report}>Open source report</a>
        </p>
      )}
    </article>
  )
}
export default function CmsBenchmarks() {
  const { data } = useCms('benchmark')
  const [filters, setFilters] = useState<Record<string, string>>({})
  if (!data?.length) return null
  const types = [
    ['software', 'CAD software'],
    ['project', 'Project'],
    ['frameworkVersion', 'Framework version'],
    ['verification', 'Verification'],
  ] as const
  const filtered = data.filter((item) =>
    types.every(([key]) => !filters[key] || item[key] === filters[key]),
  )
  return (
    <section className="section">
      <h2>Published runs</h2>
      <div className="filter-checks">
        {types.map(([key, label]) => (
          <label key={key}>
            {label}
            <select
              value={filters[key] ?? ''}
              onChange={(event) => setFilters((old) => ({ ...old, [key]: event.target.value }))}
            >
              <option value="">All</option>
              {[...new Set(data.flatMap((item) => (item[key] ? [item[key]!] : [])))]
                .sort()
                .map((value) => (
                  <option key={value}>{value}</option>
                ))}
            </select>
          </label>
        ))}
      </div>
      {filtered.length ? (
        filtered.map((item) => <RecordCard key={item.runId} item={item} />)
      ) : (
        <p>No published runs match the filters.</p>
      )}
    </section>
  )
}
