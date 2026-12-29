import { useState } from 'react'
import { useMediaUrl } from './cms'
import { Box, FileText, Layers, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { hasModel, type Project } from './data'

export function rankProject(p: Project) {
  const priority = [/slider[ -]crank/i, /pedestal|bearing housing/i, /planetary/i].findIndex((pattern) =>
    pattern.test(p.title),
  )
  return (p.source === 'fixture' ? 0 : 20 + (priority < 0 ? 0 : 10 - priority)) + Number(p.featured)
}
export function usePreview(p?: Project) {
  const gallery = useMediaUrl(p?.image ? undefined : p?.gallery?.[0])
  return p?.image || gallery || (p?.fixture ? '/studies/' + p.fixture + '.webp' : p?.drawing)
}
export function ProjectCard({ project: p, lab = false }: { project: Project; lab?: boolean }) {
  const image = usePreview(p)
  const [broken, setBroken] = useState<string>()
  return (
    <article className="project-card">
      <Link className="card-art" to={(lab ? '/lab/' : '/projects/') + p.slug} aria-label={p.title}>
        {image && broken !== image ? (
          <img onError={() => setBroken(image)} src={image} alt="" loading="lazy" />
        ) : (
          <span className="record">
            {hasModel(p) ? (
              <Box size={40} strokeWidth={1.15} />
            ) : (
              <FileText size={40} strokeWidth={1.15} />
            )}
            {hasModel(p) ? '3D workspace' : p.pdf ? 'PDF drawing' : 'Project notes'} ↗
          </span>
        )}
        <span className="art-label">{p.source === 'fixture' ? 'Procedural fixture' : p.software}</span>
      </Link>
      <div className="card-content">
        <p className="eyebrow">{p.category}</p>
        <h3>
          <Link to={(lab ? '/lab/' : '/projects/') + p.slug}>{p.title}</Link>
        </h3>
        <p className="abstract">{p.summary}</p>
        <div className="card-bottom">
          <Link to={'/projects/' + p.slug}>View details →</Link>
          <div className="cap-icons">
            {hasModel(p) && <Box size={16} aria-label="3D model" />}
            {p.assembly && <Layers size={16} aria-label="Assembly" />}
            {p.motion && <Play size={16} aria-label="Motion" />}
            {(p.drawing || p.pdf) && <FileText size={16} aria-label="Drawing" />}
          </div>
          {hasModel(p) && <Link to={(lab ? '/lab/' : '/workspace/') + p.slug}>Open workspace</Link>}
        </div>
      </div>
    </article>
  )
}
