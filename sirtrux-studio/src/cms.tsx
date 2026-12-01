import {
  RecordDangerZone,
  DeleteConfirmation,
  assetState,
  canDelete,
  cleanupAssets,
  storageSize,
} from './lifecycle'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Markdown from 'react-markdown'
import { assetFields, isAssetKind, type AssetField } from '@sirtrux/contracts'
import {
  cmsSchemas,
  benchmarkReport,
  type CmsAction,
  type CmsKind,
  type CmsRecord,
} from '@sirtrux/contracts/cms'
import { approve, changeCms, cmsState, library, type LibraryAsset } from './cms-api'
import { list as listProjects, previewAsset, stage } from './repository'

export const cmsModules = [
  ['lab', 'Engineering Lab'],
  ['video', 'Videos'],
  ['benchmark', 'Benchmarks'],
  ['document', 'Documentation'],
  ['website', 'Website Content'],
] as const
type Field = {
  key: string
  label: string
  type?: 'number' | 'long' | 'boolean' | 'date' | 'list' | 'select' | 'image' | 'pdf'
  options?: string[]
}
const common: Field = { key: 'title', label: 'Title' }
const project: Field = { key: 'project', label: 'Project slug' }
const fields: Record<CmsKind, Field[]> = {
  lab: [
    common,
    { key: 'slug', label: 'Entry slug' },
    { key: 'description', label: 'Description', type: 'long' },
    project,
    { key: 'order', label: 'Display order', type: 'number' },
    { key: 'image', label: 'Screenshot', type: 'image' },
  ],
  benchmark: [
    common,
    { key: 'runId', label: 'Run ID' },
    { key: 'runDate', label: 'Run date', type: 'date' },
    project,
    { key: 'software', label: 'CAD software' },
    { key: 'softwareVersion', label: 'CAD software version' },
    { key: 'frameworkVersion', label: 'Framework version' },
    { key: 'seconds', label: 'Execution seconds', type: 'number' },
    { key: 'manualSeconds', label: 'Measured manual seconds', type: 'number' },
    { key: 'comparable', label: 'The timings are meaningfully comparable', type: 'boolean' },
    ...(['total', 'successful', 'failed', 'blocked', 'skipped', 'other'] as const).map((key) => ({
      key,
      label: key[0].toUpperCase() + key.slice(1) + ' operations',
      type: 'number' as const,
    })),
    {
      key: 'verification',
      label: 'Verification status',
      type: 'select',
      options: ['verified', 'unverified', 'unknown'],
    },
    { key: 'provenance', label: 'Provenance', type: 'select', options: ['recorded', 'fixture'] },
    { key: 'methodology', label: 'Methodology', type: 'long' },
    { key: 'limitations', label: 'Limitations', type: 'long' },
    { key: 'hardware', label: 'Test hardware' },
    { key: 'environment', label: 'Test environment' },
    { key: 'sourceReport', label: 'Source report', type: 'pdf' },
  ],
  website: [
    { key: 'heroTitle', label: 'Homepage title' },
    { key: 'heroSubtitle', label: 'Homepage subtitle' },
    { key: 'heroDescription', label: 'Homepage description', type: 'long' },
    { key: 'heroImage', label: 'Hero image', type: 'image' },
    { key: 'featuredProjects', label: 'Featured project slugs, comma separated', type: 'list' },
    { key: 'technologyDescription', label: 'Technology description', type: 'long' },
    { key: 'about', label: 'About page', type: 'long' },
    { key: 'contactDescription', label: 'Contact description', type: 'long' },
    { key: 'contactEmail', label: 'Contact email' },
    { key: 'footer', label: 'Footer text' },
    { key: 'seoTitle', label: 'Homepage SEO title' },
    { key: 'seoDescription', label: 'Homepage SEO description' },
  ],
  video: [
    common,
    project,
    { key: 'youtube', label: 'YouTube video ID' },
    { key: 'description', label: 'Description', type: 'long' },
  ],
  document: [
    common,
    project,
    { key: 'markdown', label: 'Technical Markdown', type: 'long' },
    { key: 'pdf', label: 'Companion PDF', type: 'pdf' },
  ],
}
const ModelPreview = lazy(() => import('./model-preview'))

type Draft = Record<string, string>
function toDraft(value: unknown): Draft {
  return Object.fromEntries(
    Object.entries((value ?? {}) as Record<string, unknown>).map(([k, v]) => [
      k,
      Array.isArray(v) ? v.join(', ') : String(v),
    ]),
  )
}
function toValue(kind: CmsKind, draft: Draft) {
  const mapped = Object.fromEntries(
    fields[kind].flatMap(({ key, type }) => {
      const value = draft[key]?.trim()
      if (!value) return []
      return [
        [
          key,
          type === 'number'
            ? Number(value)
            : type === 'boolean'
              ? value === 'true'
              : type === 'list'
                ? value
                    .split(',')
                    .map((slug) => slug.trim())
                    .filter(Boolean)
                : value,
        ],
      ]
    }),
  )
  return cmsSchemas[kind].parse(kind === 'benchmark' ? { ...mapped, schemaVersion: 1 } : mapped)
}
function label(record: CmsRecord) {
  const value = toDraft(record.draft)
  return value.title || value.heroTitle || 'Website content'
}
const detail = (error: unknown) => (error instanceof Error ? error.message : 'The operation failed.')
function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  function refresh() {
    return load()
      .then(setData)
      .catch((error) => setError(detail(error)))
  }
  useEffect(() => {
    let active = true
    void load()
      .then((value) => {
        if (active) setData(value)
      })
      .catch((error) => {
        if (active) setError(detail(error))
      })
    return () => {
      active = false
    }
  }, [load])
  return { data, error, refresh }
}
export function CmsManager({ kind, title }: { kind: CmsKind; title: string }) {
  const { data, error, refresh } = useLoad(cmsState)
  const { data: assets } = useLoad(library)
  const [record, setRecord] = useState<CmsRecord>()
  const defaults: Draft =
    kind === 'lab' ? { order: '0' } : kind === 'benchmark' ? { provenance: 'recorded' } : {}
  const [draft, setDraft] = useState<Draft>(defaults)
  const [dirty, setDirty] = useState(false)
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const entries = data?.records.filter((item) => item.kind === kind) ?? []
  function open(item?: CmsRecord) {
    if (dirty && !window.confirm('Discard unsaved changes?')) return
    setRecord(item)
    setDraft(item ? toDraft(item.draft) : defaults)
    setDirty(false)
    setPreview(false)
    setMessage('')
  }
  function edit(key: string, value: string) {
    setDraft((old) => ({ ...old, [key]: value }))
    setDirty(true)
  }
  async function action(action: CmsAction) {
    if (action !== 'save' && (!record || dirty)) return
    if (action === 'publish' && (!preview || !window.confirm('Publish this approved revision?'))) return
    if (action === 'archive' && !window.confirm('Archive and unpublish this record?')) return
    setBusy(true)
    setMessage('')
    try {
      const result = await changeCms(
        kind,
        action,
        record,
        action === 'save' ? toValue(kind, draft) : undefined,
      )
      setRecord(result)
      setDirty(false)
      setMessage(
        {
          save: 'Draft saved.',
          publish: 'Revision published.',
          unpublish: 'Record unpublished.',
          archive: 'Record archived.',
          restore: 'Record restored.',
        }[action],
      )
      await refresh()
    } catch (error) {
      setMessage(detail(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <header className="section-head">
        <div>
          <h1>{title}</h1>
          <p>Manage draft and published revisions.</p>
        </div>
        {(kind !== 'website' || !entries.length) && <button onClick={() => open()}>New record</button>}
      </header>
      {error && <p role="alert">{error}</p>}
      {entries.length > 0 && (
        <section className="panel">
          <h2>Records</h2>
          <ul>
            {entries.map((item) => (
              <li key={item.id}>
                <button onClick={() => open(item)}>{label(item)}</button>
                <span>
                  {item.archived ? 'Archived' : item.published ? 'Published' : 'Draft'} · revision{' '}
                  {item.version}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(kind !== 'website' || !entries.length || record) && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void action('save')
          }}
        >
          <fieldset className="panel field-grid" disabled={busy || record?.archived}>
            <legend>{record ? 'Edit revision' : 'New draft'}</legend>
            {kind === 'benchmark' && (
              <label className="wide">
                Import benchmark JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={async (event) => {
                    const file = event.target.files?.[0]
                    event.target.value = ''
                    if (!file) return
                    try {
                      if (file.size > 262144) throw new Error('Benchmark reports must be under 256 KB.')
                      const imported = benchmarkReport.parse(JSON.parse(await file.text()))
                      setRecord(undefined)
                      setDraft(toDraft(imported))
                      setDirty(true)
                      setPreview(true)
                      setMessage('Report imported for preview. Save it as a draft.')
                    } catch (error) {
                      setMessage(detail(error))
                    }
                  }}
                />
              </label>
            )}
            {fields[kind].map(({ key, label, type, options }) => (
              <label key={key} className={type === 'long' ? 'wide' : ''}>
                {label}
                {type === 'long' ? (
                  <textarea
                    rows={4}
                    value={draft[key] ?? ''}
                    onChange={(e) => edit(key, e.target.value)}
                  />
                ) : type === 'boolean' ? (
                  <input
                    type="checkbox"
                    checked={draft[key] === 'true'}
                    onChange={(e) => edit(key, String(e.target.checked))}
                  />
                ) : type === 'select' || type === 'image' || type === 'pdf' ? (
                  <select value={draft[key] ?? ''} onChange={(e) => edit(key, e.target.value)}>
                    <option value="">Choose or leave unknown</option>
                    {(
                      options ??
                      assets
                        ?.filter(
                          (item) =>
                            item.approved && isAssetKind(type === 'pdf' ? 'pdf' : 'image', item.path),
                        )
                        .map((item) => item.path) ??
                      []
                    ).map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={type === 'date' || type === 'number' ? type : 'text'}
                    step={type === 'number' ? 'any' : undefined}
                    value={draft[key] ?? ''}
                    onChange={(e) => edit(key, e.target.value)}
                  />
                )}
              </label>
            ))}
          </fieldset>
          <div className="actions">
            <button className="primary" disabled={busy || record?.archived}>
              Save draft
            </button>
            <button type="button" onClick={() => setPreview(!preview)}>
              {preview ? 'Close preview' : 'Preview draft'}
            </button>
            {!!record?.published && (
              <button
                type="button"
                onClick={() => {
                  setDraft(toDraft(record.published))
                  setDirty(true)
                }}
              >
                Load live revision into draft
              </button>
            )}
          </div>
        </form>
      )}
      {preview && (
        <section className="panel preview" aria-label="Draft preview">
          <h2>{draft.title || draft.heroTitle || 'Draft preview'}</h2>
          <p>{draft.heroSubtitle}</p>
          <p>{draft.description || draft.heroDescription || draft.methodology}</p>
          {draft.markdown && <Markdown skipHtml>{draft.markdown}</Markdown>}
          {kind === 'benchmark' && (
            <dl>
              {fields.benchmark
                .filter((field) => field.key !== 'title')
                .map((field) => (
                  <div key={field.key}>
                    <dt>{field.label}</dt>
                    <dd>{draft[field.key] || 'Unknown'}</dd>
                  </div>
                ))}
            </dl>
          )}
        </section>
      )}
      {record && (
        <div className="actions">
          {record.archived ? (
            <button disabled={busy} onClick={() => void action('restore')}>
              Restore
            </button>
          ) : (
            <>
              <button
                className="primary"
                disabled={busy || dirty || !preview}
                onClick={() => void action('publish')}
              >
                Publish revision
              </button>
              {!!record.published && (
                <button disabled={busy || dirty} onClick={() => void action('unpublish')}>
                  Unpublish
                </button>
              )}
              <button disabled={busy || dirty} onClick={() => void action('archive')}>
                Archive
              </button>
            </>
          )}
        </div>
      )}
      {record && (
        <RecordDangerZone
          record={record}
          title={label(record)}
          kind={kind}
          disabled={dirty || busy}
          onDeleted={(result) => {
            open()
            setMessage(result)
            void refresh()
          }}
        />
      )}
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
    </>
  )
}
export function AssetLibrary({ kind, title = 'Asset Library' }: { kind?: AssetField; title?: string }) {
  const { data, error, refresh } = useLoad(library)
  const [type, setType] = useState<AssetField>(kind ?? 'image')
  const [query, setQuery] = useState('')
  const [filterType, setFilterType] = useState<AssetField | ''>('')
  const [approval, setApproval] = useState('')
  const [usage, setUsage] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [review, setReview] = useState<string[]>()
  const selectedAssets = (data ?? []).filter(
    (asset) => selected.includes(asset.path) && canDelete(asset),
  )
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState<{ asset: LibraryAsset; url: string }>()
  const [busy, setBusy] = useState(false)
  const selectedType = kind ?? filterType
  const items =
    data?.filter(
      (item) =>
        (!selectedType || isAssetKind(selectedType, item.path)) &&
        (!approval || item.approved === (approval === 'approved')) &&
        (!usage || assetState(item) === usage) &&
        (item.path + ' ' + (item.filename ?? '')).toLowerCase().includes(query.trim().toLowerCase()),
    ) ?? []
  useEffect(
    () => () => {
      if (preview?.url.startsWith('blob:')) URL.revokeObjectURL(preview.url)
    },
    [preview],
  )
  async function work(task: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try {
      await task()
      await refresh()
    } catch (error) {
      setMessage(detail(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <h1>{title}</h1>
      <section className="panel field-grid">
        {!kind && (
          <label>
            Upload type
            <select value={type} onChange={(e) => setType(e.target.value as AssetField)}>
              {assetFields.map((field) => (
                <option key={field}>{field}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Upload asset
          <input
            disabled={busy}
            type="file"
            multiple
            accept={type === 'image' ? '.webp,.png,.jpg,.jpeg' : type === 'pdf' ? '.pdf' : '.glb,.gltf'}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              event.target.value = ''
              if (files.length)
                void work(async () => {
                  for (const file of files) await stage(kind ?? type, file)
                  setMessage('Upload complete. Review assets before approval.')
                })
            }}
          />
        </label>
        {!kind && (
          <label>
            Asset type
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as AssetField | '')}
            >
              <option value="">All types</option>
              {assetFields.map((field) => (
                <option key={field}>{field}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Approval
          <select value={approval} onChange={(e) => setApproval(e.target.value)}>
            <option value="">Any status</option>
            <option value="private">Private staging</option>
            <option value="approved">Approved</option>
          </select>
        </label>
        <label>
          Search filename or asset key
          <input value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </section>
      <label>
        Usage
        <select value={usage} onChange={(e) => setUsage(e.target.value)}>
          <option value="">All assets</option>
          <option>Used</option>
          <option>Unused</option>
          <option>Unknown</option>
          <option>Pending cleanup</option>
        </select>
      </label>
      {data && (
        <p>
          {data.length} managed uploads ·{' '}
          {storageSize(data.reduce((sum, asset) => sum + (asset.bytes ?? 0), 0))} known size ·{' '}
          {data.filter((asset) => assetState(asset) === 'Used').length} used ·{' '}
          {data.filter((asset) => assetState(asset) === 'Unused').length} unused ·{' '}
          {data.filter((asset) => assetState(asset) === 'Unknown').length} unknown ·{' '}
          {data.filter((asset) => asset.pending).length} pending
        </p>
      )}
      <div className="actions">
        <button
          disabled={busy || !items.some(canDelete)}
          onClick={() => setSelected(items.filter(canDelete).map((asset) => asset.path))}
        >
          Select eligible visible assets
        </button>
        <button
          className="danger"
          disabled={busy || !selectedAssets.length}
          onClick={() => setReview(selectedAssets.map((asset) => asset.path))}
        >
          Review deletion ({selectedAssets.length})
        </button>
      </div>
      {review && (
        <DeleteConfirmation
          title="Permanently delete uploaded assets"
          busy={busy}
          cancel={() => setReview(undefined)}
          confirm={() =>
            void work(async () => {
              const outcomes = await cleanupAssets(review)
              setMessage(outcomes.join(' | '))
              if (preview && review.includes(preview.asset.path)) setPreview(undefined)
              setReview(undefined)
              setSelected([])
            })
          }
        >
          <p>
            Known reclaimable size{' '}
            {storageSize(
              (data ?? [])
                .filter((asset) => review.includes(asset.path))
                .reduce((sum, asset) => sum + (asset.bytes ?? 0), 0),
            )}
          </p>
          <ul>
            {review.map((path) => {
              const asset = data?.find((item) => item.path === path)
              return (
                <li key={path}>
                  {asset?.filename || path} · {path.split('.').at(-1)} · {storageSize(asset?.bytes)} ·{' '}
                  {asset ? assetState(asset) : 'Unknown'}
                </li>
              )
            })}
          </ul>
        </DeleteConfirmation>
      )}
      {error && <p role="alert">{error}</p>}
      {data && (
        <p role="status">
          {items.length
            ? items.length + (items.length === 1 ? ' asset' : ' assets')
            : 'No matching staged assets.'}
        </p>
      )}
      <section className="panel">
        <ul>
          {items.map((asset) => (
            <li key={asset.path}>
              <span>
                {asset.filename && asset.filename + ' · '}
                {asset.path} · {asset.approved ? 'Approved' : 'Private staging'}
              </span>
              <details>
                <summary>View usage and metadata</summary>
                <p>
                  {asset.path} · {asset.mime || asset.path.split('.').at(-1)} ·{' '}
                  {storageSize(asset.bytes)} ·{' '}
                  {asset.uploadedAt
                    ? new Date(asset.uploadedAt).toLocaleDateString()
                    : 'Upload date unavailable'}
                </p>
                <p>
                  {assetState(asset)}
                  {asset.references ? ' · ' + asset.references.length + ' references' : ''}
                </p>
                <ul>
                  {asset.references?.map((ref, index) => (
                    <li key={ref.id + index}>
                      {ref.title || ref.id} · {ref.kind} · {ref.state}
                    </li>
                  ))}
                </ul>
              </details>
              {canDelete(asset) && (
                <label>
                  <input
                    type="checkbox"
                    checked={selected.includes(asset.path)}
                    onChange={(event) =>
                      setSelected((old) =>
                        event.target.checked
                          ? [...old, asset.path]
                          : old.filter((path) => path !== asset.path),
                      )
                    }
                  />
                  Select {asset.filename || asset.path}
                </label>
              )}
              {canDelete(asset) && (
                <button className="danger" disabled={busy} onClick={() => setReview([asset.path])}>
                  {asset.pending ? 'Retry cleanup' : 'Delete unused asset'}
                </button>
              )}
              <div className="actions">
                <button
                  disabled={busy}
                  onClick={() =>
                    void work(async () => {
                      const url = await previewAsset(asset.path)
                      if (url) setPreview({ asset, url })
                    })
                  }
                >
                  Inspect
                </button>
                {!asset.approved && !asset.pending && (
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm('Approve this asset for public use when referenced?'))
                        void work(async () => {
                          await approve(asset.path)
                          setMessage('Asset approved.')
                        })
                    }}
                  >
                    Approve asset
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
      {preview && (
        <section className="panel preview">
          <h2>Asset inspection</h2>
          <p>{preview.asset.path}</p>
          {isAssetKind('model', preview.asset.path) ? (
            <Suspense fallback={<p role="status">Loading viewer…</p>}>
              <ModelPreview key={preview.url} url={preview.url} name={preview.asset.path} />
            </Suspense>
          ) : isAssetKind('image', preview.asset.path) ? (
            <img src={preview.url} alt="Staged engineering asset" />
          ) : (
            <a href={preview.url} target="_blank" rel="noreferrer">
              Open staged file
            </a>
          )}
          <button onClick={() => setPreview(undefined)}>Close inspection</button>
        </section>
      )}
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
    </>
  )
}
export function Publication({ audit = false }: { audit?: boolean }) {
  const { data: projects } = useLoad(listProjects)
  const { data, error } = useLoad(cmsState)
  return (
    <>
      <h1>{audit ? 'Audit History' : 'Publication Queue'}</h1>
      {!audit && !!projects?.length && (
        <section className="panel">
          <h2>Project revisions</h2>
          <ul>
            {projects
              .filter((record) => !record.archived)
              .map((record) => (
                <li key={record.id}>
                  <Link to={'/projects/' + record.id}>{(record.draft ?? record.published)?.title}</Link>
                  <span>{record.published ? 'Has live revision' : 'Draft'}</span>
                </li>
              ))}
          </ul>
        </section>
      )}
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p role="status">Loading records…</p>
      ) : (
        <section className="panel">
          <ul>
            {audit
              ? data.events.map((event) => (
                  <li key={event.id}>
                    <span>
                      {event.kind} · {event.action} · revision {event.version}
                    </span>
                    <time dateTime={event.at}>{new Date(event.at).toLocaleString()}</time>
                  </li>
                ))
              : data.records
                  .filter((record) => !record.archived)
                  .map((record) => (
                    <li key={record.id}>
                      <Link
                        to={
                          '/' +
                          (record.kind === 'benchmark'
                            ? 'benchmarks'
                            : record.kind === 'video'
                              ? 'videos'
                              : record.kind === 'document'
                                ? 'documentation'
                                : record.kind === 'website'
                                  ? 'content'
                                  : 'lab')
                        }
                      >
                        {label(record)}
                      </Link>
                      <span>{record.published ? 'Has live revision' : 'Draft'}</span>
                    </li>
                  ))}
          </ul>
          {!(audit ? data.events.length : data.records.length) && <p>No records yet.</p>}
        </section>
      )}
    </>
  )
}
