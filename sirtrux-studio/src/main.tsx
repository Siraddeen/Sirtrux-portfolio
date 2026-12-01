import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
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
  const [gate, setGate] = useState<'loading' | 'login' | 'editor' | 'denied' | 'recovery'>(
    local && sessionStorage.getItem('sirtrux-demo') === 'on' ? 'editor' : client ? 'loading' : 'login',
  )
  useEffect(() => {
    if (!client) return
    let generation = 0
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      const version = ++generation
      if (event === 'PASSWORD_RECOVERY') {
        setGate('recovery')
        return
      }
      if (!session) {
        setGate('login')
        return
      }
      setGate((state) =>
        state === 'editor' || state === 'denied' || state === 'recovery' ? state : 'loading',
      )
      setTimeout(() => {
        void client!.rpc('is_portfolio_editor').then(({ data, error }) => {
          if (version === generation)
            setGate((state) =>
              state === 'recovery' ? state : !error && data === true ? 'editor' : 'denied',
            )
        })
      }, 0)
    })
    return () => {
      generation++
      subscription.unsubscribe()
    }
  }, [])
  function logout() {
    if (local) {
      sessionStorage.removeItem('sirtrux-demo')
      setGate('login')
    } else void client?.auth.signOut()
  }
  if (gate === 'loading')
    return (
      <main className="login">
        <p role="status">Checking editor access…</p>
      </main>
    )
  if (gate === 'denied')
    return (
      <main className="login">
        <h1>Editor access required</h1>
        <p>Ask the portfolio owner to provision this account.</p>
        <button onClick={logout}>Sign out</button>
      </main>
    )
  if (gate === 'recovery') return <Login recovery />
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
function Login({ recovery = false }: { recovery?: boolean }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!client) return
    const data = new FormData(event.currentTarget)
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
    setBusy(true)
    setMessage('')
    try {
      if (recovery) {
        const { error } = await client.auth.updateUser({ password: String(data.get('password')) })
        if (error) throw error
        await client.auth.signOut()
        return
      }
      if (action === 'reset') {
        const { error } = await client.auth.resetPasswordForEmail(String(data.get('email')), {
          redirectTo: location.origin,
        })
        if (error) throw error
        setMessage('If the account is eligible, a recovery message will arrive shortly.')
      } else {
        const { error } = await client.auth.signInWithPassword({
          email: String(data.get('email')),
          password: String(data.get('password')),
        })
        if (error) throw error
      }
    } catch {
      setMessage('The request could not be completed. Check your account details and try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="login">
      <Brand />
      <h1>{recovery ? 'Choose a new password' : 'Editor sign in'}</h1>
      {client ? (
        <form onSubmit={submit}>
          {!recovery && (
            <label>
              Email
              <input type="email" name="email" required autoComplete="username" />
            </label>
          )}
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete={recovery ? 'new-password' : 'current-password'}
            />
          </label>
          <div className="actions">
            <button className="primary" disabled={busy}>
              {recovery ? 'Save password' : 'Sign in'}
            </button>
            {!recovery && (
              <button value="reset" formNoValidate disabled={busy}>
                Reset password
              </button>
            )}
          </div>
          {message && <p role="status">{message}</p>}
        </form>
      ) : (
        <p>
          Configure Supabase credentials to enable Studio authentication. Local demonstration is
          available through Vite.
        </p>
      )}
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
  const { data, error } = useRecords()
  return (
    <>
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
            {!data.length ? (
              <p>There are no projects in this Studio yet.</p>
            ) : (
              <ul>
                {data
                  .filter((r) => !focus || (r.draft ?? r.published)?.[focus])
                  .map((r) => (
                    <li key={r.id}>
                      <Link to={'/projects/' + r.id}>
                        {(r.draft ?? r.published)?.title ?? 'Untitled project'}
                      </Link>
                      <span>{r.archived ? 'Archived' : r.published ? 'Published' : 'Draft'}</span>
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
      const preview = local ? URL.createObjectURL(file) : await previewAsset(path)
      if (preview)
        setPreviews((old) => {
          if (old[field]?.startsWith('blob:')) URL.revokeObjectURL(old[field]!)
          return { ...old, [field]: preview }
        })
      setMessage(assetLabels[field] + ' staged.')
    } catch (error) {
      setMessage(explain(error))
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
        {record && !record.archived && (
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
                setDirty(true)
              }}
            />
          </label>
          <label>
            Video title
            <input
              value={videoTitle}
              onChange={(e) => {
                setVideoTitle(e.target.value)
                setDirty(true)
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
          {previews.image && <img src={previews.image} alt="Project cover" />}
          <p>{project.summary}</p>
          <p>{project.description}</p>
          <Markdown skipHtml>{project.caseStudy ?? ''}</Markdown>
          {!!project.assets?.model && (
            <button type="button" onClick={() => setShowModel(!showModel)}>
              {showModel ? 'Close 3D preview' : 'Inspect staged model'}
            </button>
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
