import { Grid2X2, List, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { LabCards } from './independent-lab'
import { ProjectCard } from './cards'
import { compareFeaturedProjects } from './project-order'
import { hasModel } from './data'
import { useProjects } from './repository'
import { LoadState } from './shell'

export default function Gallery({ lab = false }: { lab?: boolean }) {
  const { data, isError } = useProjects()
  const [params, setParams] = useSearchParams()
  const get = (key: string) => params.get(key) ?? ''
  const set = (key: string, value: string) =>
    setParams(
      (old) => {
        const next = new URLSearchParams(old)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  if (!data) return <LoadState error={isError} />
  const collection = lab ? data.filter((p) => hasModel(p) && (p.lab ?? (p.motion || p.assembly))) : data
  const categories = [...new Set(collection.map((p) => p.category))].sort()
  const software = [...new Set(collection.map((p) => p.software))].sort()
  const query = get('q').trim().toLowerCase()
  const results = collection
    .filter((p) => {
      if (
        ![p.title, p.summary, p.description, p.category, p.software, ...(p.tags ?? [])]
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
        return false
      if (get('category') && p.category !== get('category')) return false
      if (get('software') && p.software !== get('software')) return false
      if (get('dimension') === '3d' && !hasModel(p)) return false
      if (get('dimension') === '2d' && !(p.drawing || p.pdf)) return false
      return (
        (!get('assembly') || p.assembly) &&
        (!get('motion') || p.motion) &&
        (!get('docs') || p.pdf || p.drawing) &&
        (!get('verified') || p.verification)
      )
    })
    .sort((a, b) => {
      switch (get('sort')) {
        case 'recent':
          return b.date.localeCompare(a.date)
        case 'oldest':
          return a.date.localeCompare(b.date)
        case 'alpha':
          return a.title.localeCompare(b.title)
        default:
          return compareFeaturedProjects(a, b)
      }
    })
  return (
    <section className="wrap page">
      <div className="page-title">
        <p className="eyebrow">SIRTRUX</p>
        <h1>{lab ? 'Engineering Lab' : 'Engineering projects'}</h1>
        <p className="lead">
          {lab
            ? 'Explore mechanical assemblies and kinematic fixtures.'
            : 'Independent CAD studies and procedural demonstrations.'}
        </p>
      </div>
      {lab && <LabCards />}
      <div className="gallery-tools">
        <Link className="button" to="/workspace/local-import">
          Inspect a local model
        </Link>
      </div>
      <div className="filters">
        <label className="search">
          <Search size={19} />
          <input
            aria-label="Search projects"
            placeholder="Search projects"
            value={get('q')}
            onChange={(e) => set('q', e.target.value)}
          />
        </label>
        <select
          aria-label="Category"
          value={get('category')}
          onChange={(e) => set('category', e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          aria-label="CAD software"
          value={get('software')}
          onChange={(e) => set('software', e.target.value)}
        >
          <option value="">All software</option>
          {software.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          aria-label="Dimensions"
          value={get('dimension')}
          onChange={(e) => set('dimension', e.target.value)}
        >
          <option value="">2D and 3D</option>
          <option value="2d">2D drawing</option>
          <option value="3d">3D model</option>
        </select>
        <select
          aria-label="Sort projects"
          value={get('sort')}
          onChange={(e) => set('sort', e.target.value)}
        >
          <option value="">Featured</option>
          <option value="recent">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="alpha">Alphabetical</option>
        </select>
      </div>
      <div className="filter-checks">
        {[
          ['assembly', 'Assembly'],
          ['motion', 'Animation'],
          ['docs', 'Documentation'],
          ['verified', 'Verification'],
        ].map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={!!get(key)}
              onChange={(e) => set(key, e.target.checked ? '1' : '')}
            />
            {label}
          </label>
        ))}
        <button onClick={() => setParams({})}>Clear filters</button>
      </div>
      <div className="result-line">
        <p role="status">
          {results.length} {results.length === 1 ? 'project' : 'projects'}
        </p>
        <div>
          <button
            className="icon"
            aria-label="Grid view"
            aria-pressed={get('view') !== 'list'}
            onClick={() => set('view', '')}
          >
            <Grid2X2 size={18} />
          </button>
          <button
            className="icon"
            aria-label="List view"
            aria-pressed={get('view') === 'list'}
            onClick={() => set('view', 'list')}
          >
            <List size={18} />
          </button>
        </div>
      </div>
      {results.length ? (
        <div className={'cards ' + (get('view') === 'list' ? 'list' : '')}>
          {results.map((p) => (
            <ProjectCard key={p.slug} project={p} lab={lab} />
          ))}
        </div>
      ) : (
        <p className="empty">No projects match these filters.</p>
      )}
    </section>
  )
}
