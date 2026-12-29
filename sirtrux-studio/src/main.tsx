import ModelPreparation from './model-preparation'
import { RecordDangerZone } from './lifecycle'
import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
  useParams,
} from 'react-router-dom'
import { assetFields, projectSchema, type AssetField, type Project } from '@sirtrux/contracts'
import { Box, FileText, Layers3, LogOut, UploadCloud } from 'lucide-react'
import Markdown from 'react-markdown'
import {
  client,
  list,
  local,
  mutate,
  previewAsset,
  stage,
  type Action,
  type RecordData,
} from './repository'
import '@fontsource-variable/inter'
import './style.css'
import './experience.css'
import './direction-d.css'
import ConversionPackage from './conversion-package'
import ProjectImages from './project-images'
import MechanismEditor from './mechanism'
import { AssetLibrary, CmsManager, Publication, cmsModules } from './cms'

import CatalogueImport, { catalogueMedia } from './catalogue'

const ModelPreview = lazy(() => import('./model-preview'))

const fields = [
  ['title', 'Title'],
  ['slug', 'URL slug'],
  ['category', 'Category'],
  ['software', 'CAD software'],
  ['date', 'Project date'],
  ['summary', 'Summary'],
  ['description', 'Description'],
  ['caseStudy', 'Technical documentation (Markdown)'],
] as const
const blank: Project = {
  title: '',
  slug: '',
  category: 'Mechanical Components',
  software: 'CATIA V5',
  date: new Date().toISOString().slice(0, 10),
  summary: '',
  source: 'approved',
  featured: false,
  assembly: false,
  motion: false,
}
const assetLabels: Record<AssetField, string> = {
  image: 'Cover image',
  model: 'GLB or glTF model',
  pdf: 'Technical PDF',
}
const accept: Record<AssetField, string> = {
  image: '.png,.jpg,.jpeg,.webp',
  model: '.glb,.gltf',
  pdf: '.pdf',
}
const explain = (error: unknown) =>
  error instanceof Error
    ? error.message
    : typeof error === 'object' && error && 'message' in error
      ? String(error.message)
      : 'The operation could not be completed.'
function App() {
  const [gate, setGate] = useState<'loading' | 'login' | 'editor' | 'denied'>(
    local && sessionStorage.getItem('sirtrux-demo') === 'on' ? 'editor' : client ? 'loading' : 'login',
  )
  const signingOut = useRef(false)
  const [signOutFailed, setSignOutFailed] = useState(false)
  useEffect(() => {
    if (!client) return
    const backend = client
    let generation = 0
    let userId: string | undefined
    let timer: number | undefined
    const verify = async () => {
      if (!userId || signingOut.current) return
      const version = ++generation
      try {
        const { data, error } = await backend.rpc('is_portfolio_editor')
        if (version === generation && !signingOut.current)
          setGate(!error && data === true ? 'editor' : 'denied')
      } catch {
        if (version === generation && !signingOut.current) setGate('denied')
      }
    }
    const {
      data: { subscription },
    } = backend.auth.onAuthStateChange((event, session) => {
      generation++
      window.clearTimeout(timer)
      const nextUserId = event === 'PASSWORD_RECOVERY' ? undefined : session?.user.id
      if (!nextUserId) {
        signingOut.current = false
        setGate('login')
      } else if (userId !== nextUserId) setGate('loading')
      userId = nextUserId
      if (userId) timer = window.setTimeout(() => void verify(), 0)
    })
    const recheck = () => {
      if (document.visibilityState === 'visible') void verify()
    }
    document.addEventListener('visibilitychange', recheck)
    const interval = window.setInterval(recheck, 60_000)
    return () => {
      generation++
      subscription.unsubscribe()
      document.removeEventListener('visibilitychange', recheck)
      window.clearInterval(interval)
      window.clearTimeout(timer)
    }
  }, [])
  async function logout() {
    if (local) {
      sessionStorage.removeItem('sirtrux-demo')
      setGate('login')
    } else if (client) {
      signingOut.current = true
      setGate('denied')
      setSignOutFailed(false)
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) setSignOutFailed(true)
    }
  }
  if (gate === 'loading')
    return (
      <main className="login">
        <p role="status">Checking owner access…</p>
      </main>
    )
  if (gate === 'denied')
    return (
      <main className="login">
        <h1>Owner access required</h1>
        <p>This Google account could not be verified as the Studio owner.</p>
        <button onClick={logout}>Sign out</button>
        {signOutFailed && <p role="alert">Sign-out failed. Try again.</p>}
      </main>
    )
  if (gate === 'login')
    return local ? (
      <main className="login">
        <Brand />
        <h1>Studio demo</h1>
        <p>Use a local development session to try the publishing workflow.</p>
        <button
          className="primary"
          onClick={() => {
            sessionStorage.setItem('sirtrux-demo', 'on')
            setGate('editor')
          }}
        >
          Open local Studio
        </button>
      </main>
    ) : (
      <Login />
    )
  return (
    <div className="layout">
      <aside className="rail">
        <Brand />
        <nav aria-label="Studio">
          <p className="nav-section">Workspace</p>
          <NavLink end to="/">
            <Layers3 size={17} />
            Overview
          </NavLink>
          <Link to="/projects">
            <FileText size={17} />
            Projects
          </Link>
          <p className="nav-section">Engineering assets</p>
          <NavLink to="/assets">Asset Library</NavLink>
          <Link to="/models">3D Models</Link>
          <Link to="/drawings">Engineering Drawings</Link>
          <Link to="/assemblies">Assemblies</Link>
          <Link to="/mechanisms">Mechanisms</Link>
          <p className="nav-section">Content management</p>
          {cmsModules.map(([kind, title]) => (
            <Link
              key={kind}
              to={
                '/' +
                (kind === 'benchmark'
                  ? 'benchmarks'
                  : kind === 'video'
                    ? 'videos'
                    : kind === 'document'
                      ? 'documentation'
                      : kind === 'website'
                        ? 'content'
                        : kind)
              }
            >
              {title}
            </Link>
          ))}
          <p className="nav-section">Release management</p>
          <NavLink to="/catalogue">Catalogue Import</NavLink>
          <NavLink to="/publication">Publication Queue</NavLink>
          <Link to="/audit">Audit History</Link>
          <Link to="/settings">Settings</Link>
          <Link to="/projects/new">
            <UploadCloud size={17} />
            New project
          </Link>
        </nav>
        <button onClick={logout}>
          <LogOut size={17} />
          Sign out
        </button>
      </aside>
      <main className="content">
        {local && <p className="mode">Local demonstration</p>}
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="auth/callback" element={<Navigate to="/" replace />} />
          <Route path="projects" element={<Dashboard projects />} />
          <Route path="projects/new" element={<Editor key="new" />} />
          <Route path="projects/:id" element={<EditorRoute />} />
          <Route path="projects/:id/edit" element={<EditorRoute />} />
          <Route path="assets" element={<AssetLibrary />} />
          <Route path="models" element={<AssetLibrary key="models" kind="model" title="3D Models" />} />
          <Route
            path="drawings"
            element={<AssetLibrary key="drawings" kind="pdf" title="Engineering Drawings" />}
          />
          <Route path="assemblies" element={<Dashboard projects focus="assembly" />} />
          <Route path="mechanisms" element={<Dashboard projects focus="motion" />} />
          {cmsModules.map(([kind, title]) => (
            <Route
              key={kind}
              path={
                kind === 'benchmark'
                  ? 'benchmarks'
                  : kind === 'video'
                    ? 'videos'
                    : kind === 'document'
                      ? 'documentation'
                      : kind === 'website'
                        ? 'content'
                        : kind
              }
              element={<CmsManager key={kind} kind={kind} title={title} />}
            />
          ))}
          <Route path="catalogue" element={<CatalogueImport />} />
          <Route path="publication" element={<Publication />} />
          <Route path="audit" element={<Publication audit />} />
          <Route
            path="settings"
            element={
              <>
                <h1>Settings</h1>
                <p>{local ? 'Loopback demonstration mode' : 'Supabase editor mode'}</p>
                <Link to="/content">Edit public website content</Link>
              </>
            }
          />
          <Route
            path="*"
            element={
              <>
                <h1>Page not found</h1>
                <Link to="/">Studio overview</Link>
              </>
            }
          />
        </Routes>
      </main>
    </div>
  )
}
function Brand() {
  return (
    <Link to="/" className="brand">
      <Box size={25} />
      <span>
        SIRTRUX <small>STUDIO</small>
      </span>
    </Link>
  )
}
function Login() {
  const [message, setMessage] = useState(() => {
    const query = new URLSearchParams(location.search)
    return location.pathname === '/auth/callback' && (query.has('code') || query.has('error'))
      ? 'Google sign-in could not be completed. Start a new sign-in to try again.'
      : ''
  })
  const [busy, setBusy] = useState(false)
  async function signIn() {
    if (!client) return
    setBusy(true)
    setMessage('')
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: new URL('/auth/callback', location.origin).href },
      })
      if (error) throw error
    } catch {
      setMessage('Google sign-in is unavailable. Check your connection and try again.')
      setBusy(false)
    }
  }
  return (
    <main className="login">
      <Brand />
      <h1>Owner sign in</h1>
      <p>SIRTRUX Studio is a restricted engineering workspace.</p>
      {client ? (
        <button className="primary" disabled={busy} onClick={() => void signIn()}>
          {busy ? 'Opening Google…' : 'Continue with Google'}
        </button>
      ) : (
        <p role="alert">Studio authentication is unavailable. Check the deployment configuration.</p>
      )}
      {message && <p role="alert">{message}</p>}
    </main>
  )
}

function useRecords() {
  const [data, setData] = useState<RecordData[] | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    void list()
      .then((value) => {
        if (live) setData(value)
      })
      .catch((error) => {
        if (live) setError(explain(error))
      })
    return () => {
      live = false
    }
  }, [])
  return { data, error }
}
function Dashboard({ projects = false, focus }: { projects?: boolean; focus?: 'assembly' | 'motion' }) {
  const { state } = useLocation()
  const { data, error } = useRecords()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [software, setSoftware] = useState('')
  const [sort, setSort] = useState('recent')
  const query = search.trim().toLowerCase()
  const statusOf = (r: RecordData) => (r.archived ? 'Archived' : r.published ? 'Published' : 'Draft')
  const softwareOptions = [
    ...new Set(
      (data ?? []).flatMap((r) => {
        const cad = (r.draft ?? r.published)?.software
        return cad ? [cad] : []
      }),
    ),
  ].sort()
  const results = (data ?? []).filter((r) => {
    const project = r.draft ?? r.published
    if (!project || (focus && !project[focus])) return false
    return (
      (!status || status === statusOf(r)) &&
      (!software || software === project.software) &&
      [project.title, project.category, project.software, ...(project.tags ?? [])]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  })
  if (projects && sort !== 'recent')
    results.sort((a, b) => {
      const first = a.draft ?? a.published
      const second = b.draft ?? b.published
      return sort === 'title'
        ? (first?.title ?? '').localeCompare(second?.title ?? '')
        : (first?.date ?? '').localeCompare(second?.date ?? '')
    })
  return (
    <>
      {typeof state?.deletion === 'string' && <p role="status">{state.deletion}</p>}
      <header className="section-head">
        <div>
          <h1>
            {focus === 'assembly'
              ? 'Assemblies'
              : focus === 'motion'
                ? 'Mechanisms'
                : projects
                  ? 'Projects'
                  : 'Engineering publishing'}
          </h1>
          <p>Author project records and manage their public revisions.</p>
        </div>
        <Link className="primary button" to="/projects/new">
          Create project
        </Link>
      </header>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p role="status">Loading projects…</p>
      ) : (
        <>
          {!projects && (
            <div className="metrics">
              {[
                ['Published', data.filter((r) => r.published).length],
                ['Drafts', data.filter((r) => r.draft && !r.archived).length],
                ['Archived', data.filter((r) => r.archived).length],
              ].map(([label, value]) => (
                <div key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          )}
          <section className="panel">
            <h2>{projects ? 'All projects' : 'Recent projects'}</h2>
            {projects && (
              <div className="actions">
                <label>
                  Search projects
                  <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
                </label>
                <label>
                  Project status
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="">Any status</option>
                    <option>Draft</option>
                    <option>Published</option>
                    <option>Archived</option>
                  </select>
                </label>
                <label>
                  CAD software
                  <select value={software} onChange={(e) => setSoftware(e.target.value)}>
                    <option value="">All software</option>
                    {softwareOptions.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Sort projects
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="recent">Default order</option>
                    <option value="title">Title</option>
                    <option value="oldest">Oldest project date</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setStatus('')
                    setSoftware('')
                    setSort('recent')
                  }}
                >
                  Clear filters
                </button>
                <p role="status">{results.length} projects</p>
              </div>
            )}
            {!results.length ? (
              <p>
                {data.length
                  ? 'No projects match these filters.'
                  : 'There are no projects in this Studio yet.'}
              </p>
            ) : (
              <ul>
                {results.map((r) => (
                  <li key={r.id}>
                    <Link to={'/projects/' + r.id}>
                      {(r.draft ?? r.published)?.title ?? 'Untitled project'}
                    </Link>
                    <span>{statusOf(r)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  )
}
function EditorRoute() {
  const { id } = useParams()
  const { data, error } = useRecords()
  if (error) return <p role="alert">{error}</p>
  if (!data) return <p role="status">Loading project…</p>
  const record = data.find((r) => r.id === id)
  return record ? <Editor key={id} initial={record} /> : <h1>Project not found</h1>
}
function Editor({ initial }: { initial?: RecordData }) {
  const navigate = useNavigate()
  const [record, setRecord] = useState(initial)
  const [project, setProject] = useState<Project>(initial?.draft ?? initial?.published ?? blank)
  const [video, setVideo] = useState(project.video?.id ?? '')
  const [videoTitle, setVideoTitle] = useState(project.video?.title ?? '')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [preview, setPreview] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [approved, setApproved] = useState(false)
  const [previews, setPreviews] = useState<Partial<Record<AssetField, string>>>({})
  useEffect(() => {
    const assets = project.assets
    if (!preview || !assets) return
    let active = true
    const urls: string[] = []
    void Promise.all(
      assetFields
        .filter((field) => field !== 'model' || showModel)
        .map(async (field) => {
          const key = assets[field]
          if (!key) return
          const url = await previewAsset(key)
          if (!url) return
          if (!active) {
            if (url.startsWith('blob:')) URL.revokeObjectURL(url)
            return
          }
          urls.push(url)
          setPreviews((old) => ({ ...old, [field]: url }))
        }),
    ).catch((error) => {
      if (active) setMessage(explain(error))
    })
    return () => {
      active = false
      urls.filter((url) => url.startsWith('blob:')).forEach((url) => URL.revokeObjectURL(url))
      setPreviews({})
    }
  }, [preview, project.assets, showModel])
  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])
  const update = (patch: Partial<Project>) => {
    setProject((old) => ({ ...old, ...patch }))
    setDirty(true)
    setApproved(false)
  }
  async function upload(field: AssetField, file: File) {
    setBusy(true)
    setMessage('')
    try {
      const path = await stage(field, file)
      update({ assets: { ...project.assets, [field]: path } })
      setMessage(assetLabels[field] + ' staged.')
      return true
    } catch (error) {
      setMessage(explain(error))
      return false
    } finally {
      setBusy(false)
    }
  }
  async function action(action: Action) {
    if (action === 'publish' && !approved) {
      setMessage('Review the preview and confirm publication.')
      return
    }
    if (action !== 'save' && dirty) {
      setMessage('Save or discard the current changes first.')
      return
    }
    if (action === 'archive' && !window.confirm('Archive this project and remove its public listing?'))
      return
    setBusy(true)
    setMessage('')
    try {
      const value =
        action === 'save'
          ? projectSchema.parse({
              ...project,
              video: video ? { id: video, title: videoTitle } : undefined,
            })
          : undefined
      const result = await mutate(action, record, value)
      setRecord(result)
      if (action === 'save') setDirty(false)
      setMessage(
        {
          save: 'Draft saved.',
          publish: 'Revision published.',
          unpublish: 'Project unpublished.',
          archive: 'Project archived.',
          restore: 'Project restored.',
        }[action],
      )
      if (!record) navigate('/projects/' + result.id)
    } catch (error) {
      setMessage(explain(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <header className="section-head">
        <div>
          <Link to="/projects">Projects</Link>
          <h1>{record ? 'Edit project' : 'New project'}</h1>
          <p>
            {record?.archived
              ? 'Archived'
              : record?.published
                ? 'Published revision available'
                : 'Draft authoring'}
          </p>
        </div>
        {record && !record.archived && project.source !== 'fixture' && (
          <button
            onClick={() => {
              setRecord(undefined)
              setProject({ ...project, slug: project.slug + '-copy' })
              setDirty(true)
              setMessage('Editing a new copy. Save draft to create it.')
            }}
          >
            Duplicate
          </button>
        )}
      </header>
      <nav className="studio-authoring" aria-label="Project sections">
        <a href="#project-details">Project details</a>
        <a href="#project-assets">Visualization assets</a>
        {record && <a href="#project-publication">Publication</a>}
      </nav>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void action('save')
        }}
      >
        <fieldset disabled={busy || record?.archived} className="panel field-grid">
          <legend id="project-details">Project content</legend>
          {fields.map(([key, label]) => (
            <label
              key={key}
              className={['summary', 'description', 'caseStudy'].includes(key) ? 'wide' : ''}
            >
              {label}
              {['summary', 'description', 'caseStudy'].includes(key) ? (
                <textarea
                  value={project[key] ?? ''}
                  required={key === 'summary'}
                  rows={key === 'caseStudy' ? 7 : 3}
                  onChange={(e) => update({ [key]: e.target.value })}
                />
              ) : (
                <input
                  required
                  readOnly={key === 'slug' && project.source === 'fixture'}
                  type={key === 'date' ? 'date' : 'text'}
                  value={project[key]}
                  onChange={(e) => update({ [key]: e.target.value })}
                />
              )}
            </label>
          ))}
          <label>
            Tags, comma separated
            <input
              value={project.tags?.join(',') ?? ''}
              onChange={(e) => update({ tags: e.target.value.split(',') })}
            />
          </label>
          <label>
            YouTube video ID
            <input
              value={video}
              onChange={(e) => {
                setVideo(e.target.value)
                update({})
              }}
            />
          </label>
          <label>
            Video title
            <input
              value={videoTitle}
              onChange={(e) => {
                setVideoTitle(e.target.value)
                update({})
              }}
            />
          </label>
          <div className="checks wide">
            {(
              [
                ['featured', 'Feature on the homepage'],
                ['lab', 'Show in Engineering Lab'],
                ['assembly', 'Model is an assembly'],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={!!project[key]}
                  onChange={(e) => update({ [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={busy || record?.archived} className="panel field-grid">
          <legend id="project-assets">Engineering assets</legend>
          <ModelPreparation
            occupied={!!(project.assets?.model || project.model || project.fixture)}
            onStage={(file) => upload('model', file)}
          />
          {assetFields.map((field) => (
            <div className="asset" key={field}>
              <label>
                <UploadCloud size={20} />
                {assetLabels[field]}
                <input
                  type="file"
                  accept={accept[field]}
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    if (file) void upload(field, file)
                  }}
                />
              </label>
              {project.assets?.[field] && (
                <p>
                  Staged for this revision{' '}
                  <button
                    type="button"
                    onClick={() => {
                      const rest = { ...project.assets }
                      delete rest[field]
                      update({ assets: rest })
                    }}
                  >
                    Clear
                  </button>
                </p>
              )}
              {previews[field] && field !== 'model' && (
                <a href={previews[field]} target="_blank" rel="noreferrer">
                  Open preview
                </a>
              )}
            </div>
          ))}
        </fieldset>
        <details className="legacy-tools">
          <summary>Legacy conversion tools and appearance</summary>
          <ConversionPackage
            disabled={busy || !!record?.archived}
            specifications={project.specifications}
            onAppearance={(value) =>
              update({ specifications: { ...project.specifications, 'Workspace material': value } })
            }
            onImport={async (file, metadata) => {
              const path = await stage('model', file)
              update({
                assets: { ...project.assets, model: path },
                specifications: { ...project.specifications, ...metadata },
              })
              setMessage('Conversion model staged. Save the draft to retain it.')
            }}
          />
        </details>
        <ProjectImages
          paths={project.gallery ?? []}
          cover={project.assets?.image}
          disabled={busy || !!record?.archived}
          onChange={(gallery) => update({ gallery })}
          onCover={(image) => update({ assets: { ...project.assets, image } })}
        />
        {(project.assets?.model || project.model) && (
          <MechanismEditor
            value={project.mechanism}
            disabled={busy || !!record?.archived}
            onChange={(mechanism) => update({ mechanism, motion: !!mechanism })}
          />
        )}
        <div className="actions">
          <button className="primary" disabled={busy || record?.archived}>
            Save draft
          </button>
          <button type="button" onClick={() => setPreview(!preview)}>
            {preview ? 'Close preview' : 'Preview project'}
          </button>
        </div>
      </form>
      {preview && (
        <section className="panel preview">
          <h2>{project.title || 'Untitled project'}</h2>
          {project.source === 'fixture' && (
            <>
              <img src={catalogueMedia(project)} alt="Bundled procedural geometry" />
              {project.pdf && <a href={'/catalogue' + project.pdf}>Open bundled technical PDF</a>}
              {project.drawing && <a href={'/catalogue' + project.drawing}>Open bundled SVG drawing</a>}
            </>
          )}
          {previews.image && <img src={previews.image} alt="Project cover" />}
          <p>{project.summary}</p>
          <p>{project.description}</p>
          <Markdown skipHtml>{project.caseStudy ?? ''}</Markdown>
          {(project.assets?.model || project.fixture) && (
            <button type="button" onClick={() => setShowModel(!showModel)}>
              {showModel
                ? 'Close 3D preview'
                : project.fixture
                  ? 'Inspect procedural model'
                  : 'Inspect staged model'}
            </button>
          )}
          {showModel && project.fixture && (
            <Suspense fallback={<p>Loading model viewer…</p>}>
              <ModelPreview key={project.fixture} fixture={project.fixture} name={project.title} />
            </Suspense>
          )}
          {showModel && previews.model && project.assets?.model && (
            <Suspense fallback={<p>Loading model viewer…</p>}>
              <ModelPreview key={previews.model} url={previews.model} name={project.assets.model} />
            </Suspense>
          )}
          {video && <p>Video · {videoTitle || video}</p>}
        </section>
      )}
      {record && (
        <section className="panel">
          <h2 id="project-publication">Publication</h2>
          {!record.archived && (
            <label className="check">
              <input
                type="checkbox"
                checked={approved}
                onChange={(e) => setApproved(e.target.checked)}
              />
              I reviewed this revision and its web assets.
            </label>
          )}
          <div className="actions">
            {record.archived ? (
              <button disabled={busy} onClick={() => void action('restore')}>
                Restore
              </button>
            ) : (
              <>
                <button
                  className="primary"
                  disabled={busy || dirty || !approved}
                  onClick={() => void action('publish')}
                >
                  Publish revision
                </button>
                {record.published && (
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
        </section>
      )}
      {record && (
        <RecordDangerZone
          record={record}
          title={project.title}
          slug={project.slug}
          kind="project"
          disabled={dirty || busy}
          onDeleted={(deletion) => navigate('/projects', { replace: true, state: { deletion } })}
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
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
