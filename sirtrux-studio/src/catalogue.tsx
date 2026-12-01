import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { projectSchema, type Project } from '@sirtrux/contracts'
import manifest from '../../shared/catalogue.json'
import { importCatalogue, list, type RecordData } from './repository'

export const catalogue = projectSchema.array().parse(manifest)
export const catalogueMedia = (project: Project) =>
  '/catalogue/renders/' + (project.fixture ?? 'flange') + '.webp'

function matches(records: RecordData[], slug: string) {
  return records.find((record) => record.draft?.slug === slug || record.published?.slug === slug)
}

export default function CatalogueImport() {
  const [records, setRecords] = useState<RecordData[]>()
  const [selected, setSelected] = useState<string[]>([])
  const [results, setResults] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')
  const [review, setReview] = useState(false)
  useEffect(() => {
    let active = true
    void list().then(
      (data) => {
        if (active) setRecords(data)
      },
      () => {
        if (active) setError('Could not check existing projects. Reload before importing.')
      },
    )
    return () => {
      active = false
    }
  }, [])
  const available = records ? catalogue.filter((project) => !matches(records, project.slug)) : []
  async function importSelected() {
    if (!records || progress) return
    const next = [...records]
    for (const slug of selected) {
      setProgress('Importing ' + slug + '…')
      try {
        next.push(await importCatalogue(slug))
        setResults((old) => ({ ...old, [slug]: 'Draft created.' }))
      } catch (error) {
        const reason =
          error && typeof error === 'object' && 'message' in error
            ? String(error.message)
            : 'Request failed.'
        setResults((old) => ({ ...old, [slug]: 'Import failed: ' + reason }))
      }
    }
    try {
      const latest = await list()
      setRecords(latest)
      setSelected(selected.filter((slug) => !matches(latest, slug)))
    } catch {
      setRecords(next)
      setSelected(selected.filter((slug) => !matches(next, slug)))
      setError('Could not refresh project status. Reload before importing again.')
    }
    setReview(false)
    setProgress('')
  }
  return (
    <>
      <h1>Engineering Catalogue Import</h1>
      <p>Review the bundled procedural fixtures and import selected projects as unpublished drafts.</p>
      {error && <p role="alert">{error}</p>}
      <fieldset className="panel" disabled={!records || !!progress || !!error}>
        <legend>Bundled projects</legend>
        <div className="actions">
          <button
            onClick={() => {
              setSelected(available.map((project) => project.slug))
              setReview(false)
            }}
          >
            Select all available projects
          </button>
          <button disabled={!selected.length} onClick={() => setReview(true)}>
            Preview selected projects
          </button>
        </div>
        <ul>
          {catalogue.map((project) => {
            const record = records && matches(records, project.slug)
            const imported =
              record?.draft?.source === 'fixture' || record?.published?.source === 'fixture'
            return (
              <li key={project.slug}>
                <label>
                  <input
                    type="checkbox"
                    disabled={!!record}
                    checked={selected.includes(project.slug)}
                    onChange={(event) => {
                      setReview(false)
                      setSelected((old) =>
                        event.target.checked
                          ? [...old, project.slug]
                          : old.filter((slug) => slug !== project.slug),
                      )
                    }}
                  />
                  {project.title}
                </label>
                <span>
                  {project.category} · {project.software}
                </span>
                <span>
                  {!records
                    ? 'Checking'
                    : record
                      ? imported
                        ? record.archived
                          ? 'Archived'
                          : record.published
                            ? 'Published'
                            : 'Draft exists'
                        : 'Conflict: an existing project uses this slug'
                      : 'Available'}
                </span>
                {imported && record && <Link to={'/projects/' + record.id}>Open imported draft</Link>}
                {results[project.slug] && <span>{results[project.slug]}</span>}
              </li>
            )
          })}
        </ul>
      </fieldset>
      {progress && <p role="status">{progress}</p>}
      {review && (
        <section className="panel">
          <h2>Import preview</h2>
          {catalogue
            .filter((project) => selected.includes(project.slug))
            .map((project) => (
              <article key={project.slug}>
                <img src={catalogueMedia(project)} alt="" width="180" loading="lazy" />
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <p>
                  {
                    [
                      project.drawing,
                      project.pdf,
                      project.comparison?.before,
                      project.comparison?.after,
                    ].filter(Boolean).length
                  }{' '}
                  bundled supporting files
                </p>
              </article>
            ))}
          <button
            className="primary"
            disabled={!!progress || !!error}
            onClick={() => void importSelected()}
          >
            Import selected projects as drafts
          </button>
        </section>
      )}
    </>
  )
}
