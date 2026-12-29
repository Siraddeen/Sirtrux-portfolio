import { useProjects } from './repository'
import { Link, useParams } from 'react-router-dom'
import { useCms, useMediaUrl } from './cms'
import { NotFound } from './shell'
import type { CmsValue } from '@sirtrux/contracts/cms'
function Screenshot({ entry }: { entry: CmsValue<'lab'> }) {
  const url = useMediaUrl(entry.image)
  return url ? <img src={url} alt={entry.title + ' engineering screenshot'} loading="lazy" /> : null
}
export function LabCards() {
  const { data } = useCms('lab')
  if (!data?.length) return null
  return (
    <section className="section">
      <h2>Experiments</h2>
      <div className="cards">
        {[...data]
          .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
          .map((entry) => (
            <article className="project-card" key={entry.slug}>
              {entry.image && (
                <Link to={'/lab/entries/' + entry.slug} aria-label={entry.title} className="card-art">
                  <Screenshot entry={entry} />
                </Link>
              )}
              <div className="card-content">
                <h3>
                  <Link to={'/lab/entries/' + entry.slug}>{entry.title}</Link>
                </h3>
                <p>{entry.description}</p>
              </div>
            </article>
          ))}
      </div>
    </section>
  )
}
export default function LabEntry() {
  const { data: projects } = useProjects()
  const { slug } = useParams()
  const { data, isPending } = useCms('lab')
  const entry = data?.find((row) => row.slug === slug)
  if (isPending)
    return (
      <p className="wrap page" role="status">
        Loading Lab entry…
      </p>
    )
  if (!entry) return <NotFound />
  return (
    <article className="wrap page">
      <p className="crumb">
        <Link to="/lab">Engineering Lab</Link>
      </p>
      <h1>{entry.title}</h1>
      <p className="lead">{entry.description}</p>
      <div className="lab-screenshot">
        <Screenshot entry={entry} />
      </div>
      {entry.project && projects?.some((p) => p.slug === entry.project) && (
        <Link className="button" to={'/projects/' + entry.project}>
          Open related project
        </Link>
      )}
    </article>
  )
}
