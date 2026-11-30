import { Box, FileText, Layers, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { hasModel, type Project } from './data'

export function ProjectCard({ project: p, lab = false }: { project: Project; lab?: boolean }) {
  const image = p.image ?? (p.fixture ? '/renders/' + p.fixture + '.webp' : p.drawing)
  return (
    <article className="project-card">
      <Link className="card-art" to={(lab ? '/lab/' : '/projects/') + p.slug} aria-label={p.title}>
        {image ? <img src={image} alt="" loading="lazy" /> : <Box size={52} />}
        <span className="art-label">{p.source === 'fixture' ? 'Procedural fixture' : p.software}</span>
      </Link>
      <div className="card-content">
        <p className="eyebrow">{p.category}</p>
        <h3>
          <Link to={(lab ? '/lab/' : '/projects/') + p.slug}>{p.title}</Link>
        </h3>
        <p>{p.summary}</p>
        <div className="card-bottom">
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
