import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Download, Minus, Plus, RotateCcw } from 'lucide-react'
import Report from './report'
import { Link, useParams } from 'react-router-dom'
import { hasModel } from './data'
import ProjectImages from './project-images'
import CmsProjectContent from './cms-project-content'
import { ProjectCard, usePreview } from './cards'
import Comparison from './comparison'
import { useProjects } from './repository'
import { LoadState, NotFound } from './shell'

const Pdf = lazy(() => import('./pdf'))
export default function Detail() {
  const { slug } = useParams()
  const { data, isError } = useProjects()
  useEffect(() => {
    const p = data?.find((item) => item.slug === slug)
    if (p) document.title = p.title + ' | SIRTRUX'
    return () => {
      document.title = 'SIRTRUX Engineering Portfolio | R. Siraddeen'
    }
  }, [data, slug])
  const project = data?.find((p) => p.slug === slug)
  const image = usePreview(project)
  if (!data) return <LoadState error={isError} />
  if (!project) return <NotFound />
  const related = data
    .filter((p) => p.slug !== slug && (p.category === project.category || (p.motion && project.motion)))
    .slice(0, 3)
  return (
    <article className="wrap page project-case-study">
      <div className="crumb">
        <Link to="/projects">Projects</Link> / {project.title}
      </div>
      <div className={image ? 'project-heading' : 'project-heading text-only'}>
        <div>
          <p className="eyebrow">Independent study / {project.category}</p>
          <h1>{project.title}</h1>
          <p className="lead">{project.summary}</p>
          <p className="metadata">
            {project.source === 'fixture' ? 'Procedural fixture' : project.software}
            {project.assembly ? ' · Assembly' : ''}
            {project.motion ? ' · Motion' : ''}
          </p>
          <div className="actions">
            <Link className="button" to="/contact">
              Request a quote
            </Link>
            {hasModel(project) && (
              <Link className="button primary" to={'/workspace/' + project.slug}>
                Open engineering workspace
              </Link>
            )}
          </div>
        </div>
        {image && <img src={image} alt={project.title} />}
      </div>
      {project.specifications && (
        <section className="section">
          <h2>Technical specifications</h2>
          <dl className="specs">
            {Object.entries(project.specifications).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {project.description && <p className="lead">{project.description}</p>}

      {project.comparison && <Comparison {...project.comparison} />}
      {project.video && <ProjectVideo {...project.video} />}
      {project.drawing && <Drawing url={project.drawing} />}
      {project.pdf && (
        <Suspense fallback={<p role="status">Loading PDF viewer…</p>}>
          <Pdf url={project.pdf} />
        </Suspense>
      )}
      {project.verification && (
        <p>
          <a href={project.verification}>Open verification report</a>
        </p>
      )}
      {!!project.gallery?.length && <ProjectImages paths={project.gallery} title={project.title} />}
      {project.caseStudy && (
        <details className="prose report">
          <summary>Case study · Full technical report</summary>
          <Report>{project.caseStudy}</Report>
        </details>
      )}
      <CmsProjectContent slug={project.slug} />
      {!!related.length && (
        <section className="section">
          <h2>Related engineering work</h2>
          <div className="cards">
            {related.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
function ProjectVideo({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false)
  return (
    <section className="section">
      <h2>{title}</h2>
      {playing ? (
        <iframe
          className="video"
          src={'https://www.youtube-nocookie.com/embed/' + id}
          title={title}
          allowFullScreen
        />
      ) : (
        <button className="button" onClick={() => setPlaying(true)}>
          Load video
        </button>
      )}
    </section>
  )
}
function Drawing({ url }: { url: string }) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState([0, 0])
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  return (
    <section className="section">
      <div className="section-head">
        <h2>Engineering drawing</h2>
        <div className="actions">
          <button
            className="icon"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
          >
            <Minus size={17} />
          </button>
          <button
            className="icon"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(4, z + 0.25))}
          >
            <Plus size={17} />
          </button>
          <button
            className="icon"
            aria-label="Reset drawing view"
            onClick={() => {
              setZoom(1)
              setPan([0, 0])
            }}
          >
            <RotateCcw size={17} />
          </button>
          <a className="button" href={url} download>
            <Download size={17} /> Download drawing
          </a>
        </div>
      </div>
      <div
        className="drawing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY, left: pan[0], top: pan[1] }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (d) setPan([d.left + e.clientX - d.x, d.top + e.clientY - d.y])
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
      >
        <img
          draggable={false}
          src={url}
          alt="Dimensioned engineering drawing"
          style={{ transform: 'translate(' + pan[0] + 'px,' + pan[1] + 'px) scale(' + zoom + ')' }}
        />
      </div>
    </section>
  )
}
