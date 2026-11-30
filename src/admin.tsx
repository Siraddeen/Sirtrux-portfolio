import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { Session } from '@supabase/supabase-js'
import { projectSchema } from './data'
import { benchmarkSchema } from './info'
import { maxModelBytes, validateModel } from './import-model'
import { configError, projectsKey, supabase } from './repository'
import { fetchModel } from './import-model'
import { disposeModel } from './geometry'
import { NotFound } from './shell'

type Table = 'projects' | 'benchmarks'
type RecordRow = { id: string; content: unknown; status: 'draft' | 'published' }
const nav = [
  ['Overview', '/admin'],
  ['Projects', '/admin/projects'],
  ['Assets', '/admin/assets'],
  ['Benchmarks', '/admin/benchmarks'],
  ['Settings', '/admin/settings'],
]
export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const cache = useQueryClient()
  const [allowed, setAllowed] = useState<boolean | undefined>(undefined)
  useEffect(() => {
    if (!supabase) return
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, current) => {
      setSession(current)
    })
    return () => subscription.unsubscribe()
  }, [])
  const userId = session?.user.id
  useEffect(() => {
    const client = supabase
    if (!userId || !client) return
    let active = true
    void client.rpc('is_portfolio_editor').then(({ data, error }) => {
      if (active) setAllowed(!error && data === true)
    })
    return () => {
      active = false
      setAllowed(undefined)
      cache.removeQueries({ queryKey: ['admin'] })
    }
  }, [userId, cache])
  if (!supabase)
    return (
      <section className="wrap page">
        <h1>Portfolio administration</h1>
        <p>{configError || 'Administration requires Supabase mode and an editor account.'}</p>
        <Link className="button" to="/projects">
          Browse public projects
        </Link>
      </section>
    )
  if (session === undefined || (session && allowed === undefined))
    return (
      <p className="wrap page" role="status">
        Checking access…
      </p>
    )
  return (
    <Routes>
      <Route
        path="login"
        element={session ? <Navigate to={allowed ? '/admin' : '/unauthorized'} replace /> : <Login />}
      />
      <Route
        path="*"
        element={
          !session ? (
            <Navigate to="/admin/login" replace />
          ) : !allowed ? (
            <Navigate to="/unauthorized" replace />
          ) : (
            <section className="wrap page">
              <nav className="admin-nav" aria-label="Administration">
                {nav.map(([label, path]) => (
                  <Link className="button" key={path} to={path}>
                    {label}
                  </Link>
                ))}
                <button onClick={() => void supabase?.auth.signOut()}>Sign out</button>
              </nav>
              <Routes>
                <Route
                  index
                  element={
                    <>
                      <h1>Portfolio administration</h1>
                      <p>Manage project drafts, review web assets, and publish benchmark records.</p>
                    </>
                  }
                />
                <Route path="projects" element={<Records table="projects" />} />
                <Route path="projects/new" element={<Editor key="new-project" table="projects" />} />
                <Route path="projects/:id/edit" element={<EditorById table="projects" />} />
                <Route path="benchmarks" element={<Records table="benchmarks" />} />
                <Route
                  path="benchmarks/new"
                  element={<Editor key="new-benchmark" table="benchmarks" />}
                />
                <Route path="benchmarks/:id/edit" element={<EditorById table="benchmarks" />} />
                <Route path="assets" element={<Assets />} />
                <Route
                  path="settings"
                  element={
                    <>
                      <h1>Settings</h1>
                      <p>Signed in as {session.user.email}</p>
                      <p>Editor membership is provisioned in Supabase.</p>
                    </>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </section>
          )
        }
      />
    </Routes>
  )
}
function Login() {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<{ email: string; password: string }>()
  const [error, setError] = useState('')
  return (
    <section className="wrap page narrow">
      <h1>Editor sign in</h1>
      <form
        className="editor"
        onSubmit={handleSubmit(async (values) => {
          setError('')
          const result = await supabase!.auth.signInWithPassword(values)
          if (result.error) setError('Sign-in failed. Check the email and password.')
        })}
      >
        <label>
          Email
          <input type="email" required autoComplete="username" {...register('email')} />
        </label>
        <label>
          Password
          <input type="password" required autoComplete="current-password" {...register('password')} />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="button primary" disabled={isSubmitting}>
          Sign in
        </button>
      </form>
    </section>
  )
}
function useRecords(table: Table) {
  return useQuery({
    queryKey: ['admin', table],
    queryFn: async () => {
      const { data, error } = await supabase!
        .from(table)
        .select('id,content,status')
        .order('updated_at', { ascending: false })
      if (error) throw error
      return data as RecordRow[]
    },
  })
}
function Records({ table }: { table: Table }) {
  const { data, isPending, isError } = useRecords(table)
  return (
    <>
      <div className="section-head">
        <h1>{table === 'projects' ? 'Projects' : 'Benchmarks'}</h1>
        <Link className="button primary" to={'/admin/' + table + '/new'}>
          Create draft
        </Link>
      </div>
      {isError ? (
        <p role="alert">Records could not be loaded.</p>
      ) : isPending ? (
        <p role="status">Loading records…</p>
      ) : data?.length ? (
        <ul className="record-list">
          {data.map((row) => (
            <li key={row.id}>
              <span>
                {(row.content as { title?: string })?.title || row.id} · {row.status}
              </span>
              <Link to={'/admin/' + table + '/' + row.id + '/edit'}>Edit</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No records yet.</p>
      )}
    </>
  )
}
function EditorById({ table }: { table: Table }) {
  const { id } = useParams()
  const { data, isPending, isError } = useRecords(table)
  if (isError) return <p role="alert">Record could not be loaded.</p>
  if (isPending) return <p role="status">Opening record…</p>
  const row = data?.find((item) => item.id === id)
  return row ? <Editor key={id} table={table} row={row} /> : <NotFound />
}
const template = {
  projects: {
    slug: 'engineering-project',
    title: 'Engineering project',
    category: '3D Modeling',
    software: 'CATIA',
    summary: 'Project summary',
    date: new Date().toISOString().slice(0, 10),
    source: 'approved',
  },
  benchmarks: {
    title: 'Workflow comparison',
    baseline: 0,
    automated: 0,
    unit: 'min',
    methodology: 'Describe the measured workflows and method',
    provenance: 'recorded',
  },
}
function Editor({ table, row }: { table: Table; row?: RecordRow }) {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { isSubmitting },
  } = useForm<{ json: string; status: RecordRow['status']; confirm: boolean }>({
    defaultValues: {
      json: JSON.stringify(row?.content ?? template[table], null, 2),
      status: row?.status ?? 'draft',
    },
  })
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<{ title: string; description: string } | null>(null)
  const client = useQueryClient(),
    navigate = useNavigate()
  const save = handleSubmit(async (values) => {
    setError('')
    try {
      const content = (table === 'projects' ? projectSchema : benchmarkSchema).parse(
        JSON.parse(values.json),
      )
      if (
        table === 'projects' &&
        values.status === 'published' &&
        'source' in content &&
        content.source !== 'approved'
      )
        throw new Error('Publish approved project records only.')
      if (
        table === 'benchmarks' &&
        values.status === 'published' &&
        'provenance' in content &&
        content.provenance !== 'recorded'
      )
        throw new Error('Publish recorded benchmark runs only.')
      if (values.status === 'published' && !values.confirm)
        throw new Error('Confirm publication after reviewing the record and assets.')
      if (values.status === 'published' && 'model' in content && content.model) {
        const root = await fetchModel(content.model, AbortSignal.timeout(30000))
        disposeModel(root)
      }
      const payload = { content, status: values.status, updated_at: new Date().toISOString() }
      const db = supabase!.from(table)
      const result = row
        ? await db.update(payload).eq('id', row.id).select('id').single()
        : await db.insert(payload).select('id').single()
      if (result.error) throw new Error(result.error.message)
      await Promise.all([
        client.invalidateQueries({ queryKey: ['admin', table] }),
        client.invalidateQueries({ queryKey: table === 'projects' ? projectsKey : ['benchmarks'] }),
      ])
      navigate('/admin/' + table)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  })
  return (
    <>
      <h1>{row ? 'Edit record' : 'Create record'}</h1>
      <form className="editor" onSubmit={save}>
        <label>
          Record content (JSON)
          <textarea rows={16} spellCheck={false} required {...register('json')} />
        </label>
        <label>
          Visibility
          <select {...register('status')}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <button
          type="button"
          className="button"
          onClick={() => {
            try {
              const content = (table === 'projects' ? projectSchema : benchmarkSchema).parse(
                JSON.parse(getValues('json')),
              )
              setError('')
              setPreview({
                title: content.title,
                description: 'summary' in content ? content.summary : content.methodology,
              })
            } catch (reason) {
              setPreview(null)
              setError(String(reason))
            }
          }}
        >
          Preview record
        </button>
        {preview && (
          <article className="notice">
            <h2>{preview.title}</h2>
            <p>{preview.description}</p>
          </article>
        )}
        <label className="acknowledge">
          <input type="checkbox" {...register('confirm')} /> I reviewed the record and approve
          publication.
        </label>
        {error && (
          <pre className="notice" role="alert">
            {error}
          </pre>
        )}
        <button className="button primary" disabled={isSubmitting}>
          Save record
        </button>
      </form>
    </>
  )
}
function Assets() {
  const client = useQueryClient()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const bin = supabase!.storage.from('portfolio-staging')
  const { data, isPending, isError } = useQuery({
    queryKey: ['admin', 'assets'],
    queryFn: async () => {
      const { data, error } = await bin.list('', { limit: 100 })
      if (error) throw error
      return data
    },
  })
  return (
    <>
      <h1>Asset staging</h1>
      <p>
        Validate GLB and self-contained glTF files in private storage. Publish approved exports through
        the owner’s asset workflow.
      </p>
      <label className="button">
        Stage model{' '}
        <input
          aria-label="Stage model"
          type="file"
          accept=".glb,.gltf"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            setBusy(true)
            setMessage('Validating model…')
            try {
              if (file.size > maxModelBytes) throw new Error('Model exceeds 40 MB.')
              validateModel(await file.arrayBuffer(), file.name)
              const path = crypto.randomUUID() + '-' + file.name.replace(/[^\w.-]/g, '-')
              const { error } = await bin.upload(path, file, {
                contentType: file.name.toLowerCase().endsWith('.glb')
                  ? 'model/gltf-binary'
                  : 'model/gltf+json',
              })
              if (error) throw error
              setMessage('Model staged privately.')
              await client.invalidateQueries({ queryKey: ['admin', 'assets'] })
            } catch (reason) {
              setMessage(reason instanceof Error ? reason.message : String(reason))
            } finally {
              setBusy(false)
            }
          }}
        />
      </label>
      {message && <p role="status">{message}</p>}
      {isError ? (
        <p role="alert">Assets could not be listed.</p>
      ) : isPending ? (
        <p role="status">Loading assets…</p>
      ) : (
        <ul className="record-list">
          {data?.map((item) => (
            <li key={item.name}>{item.name}</li>
          ))}
        </ul>
      )}
    </>
  )
}
