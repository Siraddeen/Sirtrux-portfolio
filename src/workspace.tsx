import { usePreview } from './cards'
import { Box, Eye, EyeOff, Focus, Maximize, Pause, Play, RotateCcw, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Box3, Euler, Quaternion, Vector3 } from 'three'
import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import { hasModel, type Project } from './data'
import { disposeModel, makeFixture } from './geometry'
import { fetchModel, maxModelBytes, parseModel } from './import-model'
import { NativeAnimation, clipLabel } from './native-animation'
import { useProjects } from './repository'
import { LoadState, NotFound } from './shell'
import Viewer, {
  assembly,
  defaults,
  type Entry,
  type Model,
  type NativeSettings,
  type Mode,
  type Settings,
  type Vec,
  type View,
} from './viewer'
import { importedPose } from './imported-motion'
import { labels, type ViewportLayout } from './viewport-layout'
import { Boundary } from './boundary'

const scales = { mm: 1, cm: 0.1, m: 0.001, in: 1 / 25.4 } as const
type Unit = keyof typeof scales
const fmt = (value: number) => Number(value.toFixed(2)).toString()
const formatVec = (v: Vector3) => v.toArray().map(fmt).join(' × ')
export default function Workspace({ lab = false }: { lab?: boolean }) {
  const { slug } = useParams()
  const { data, isError } = useProjects()
  if (slug === 'local-import') return <Inspection key={slug} lab={lab} />
  if (!data) return <LoadState error={isError} />
  const project = data.find((item) => item.slug === slug)
  if (!project || !hasModel(project) || (lab && !(project.lab ?? (project.motion || project.assembly))))
    return <NotFound />
  return <Inspection key={slug} project={project} lab={lab} />
}
function Inspection({ project, lab }: { project?: Project; lab: boolean }) {
  const isFixtureKnuckle = project?.fixture === 'knuckle'
  const initial = useMemo(
    () => ({ ...defaults, angle: isFixtureKnuckle ? 22 : defaults.angle, knuckle: isFixtureKnuckle }),
    [isFixtureKnuckle],
  )
  const [presentation, setPresentation] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [layout, setLayout] = useState<ViewportLayout>(1)
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 790px)').matches)
  const [material, setMaterial] = useState('')
  const [componentPresets, setComponentPresets] = useState<Record<string, string>>({})
  const effectiveLayout = compact ? 1 : layout
  useEffect(() => {
    const media = matchMedia('(max-width: 790px)')
    const update = () => setCompact(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const [unit, setUnit] = useState<Unit>('mm')
  const [store] = useState(() => createStore<Settings>(() => initial))
  const settings = useStore(store)
  const set = store.setState
  const [base, setBase] = useState<Model | null>(null)
  const [imported, setImported] = useState<{ model: Model; name: string } | null>(null)
  const [collapsed, setCollapsed] = useState<string[]>([])
  const [loading, setLoading] = useState('')
  const [error, setError] = useState('')
  const [panels, setPanels] = useState({ tree: true, properties: true })
  const still = usePreview(project)
  const unavailable = (
    <div className="viewport-fallback">
      <p>3D requires WebGL 2. The viewport could not start.</p>
      {project && !imported && (
        <Link to={'/projects/' + project.slug}>
          {still && <img src={still} alt={project.title} />}View project details →
        </Link>
      )}
    </div>
  )
  const active = imported?.model ?? base
  const entries = useMemo(() => (active ? assembly(active.root) : []), [active])
  const activeObject = entries.find((entry) => entry.id === settings.selected)
  const stage = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const mounted = useRef(false)
  const [readout, setReadout] = useState(initial.angle)
  const [nativeTime, setNativeTime] = useState(0)
  const fixture = project?.fixture
  const modelUrl = useRef(project?.model)
  modelUrl.current = project?.model
  const modelKey = project?.model ? (project.assets?.model ?? project.model) : ''
  const manualMotion = JSON.stringify(project?.mechanism ?? null)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      request.current++
    }
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    let item: Model | null = null
    setBase(null)
    if (fixture) {
      item = makeFixture(fixture)
      setBase(item)
    } else if (modelUrl.current) {
      setLoading('Downloading approved model…')
      fetchModel(modelUrl.current, controller.signal)
        .then(({ root, clips }) => {
          if (controller.signal.aborted) {
            disposeModel(root)
            return
          }
          item = { root }
          if (
            clips.some(
              (clip) => Number.isFinite(clip.duration) && clip.duration > 0 && clip.tracks.length,
            )
          )
            item.native = new NativeAnimation(root, clips)
          const mechanism = JSON.parse(manualMotion) as Project['mechanism']
          if (mechanism) {
            try {
              item.pose = importedPose(root, mechanism)
            } catch (error) {
              if (!item.native?.clips.length) throw error
              setError('Manual engineering motion is unavailable for this model.')
            }
          }
          setBase(item)
        })
        .catch((reason) => {
          if (!controller.signal.aborted) setError(String(reason))
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading('')
        })
    }
    return () => {
      controller.abort()
      item?.native?.dispose()
      if (item) disposeModel(item.root)
    }
  }, [fixture, modelKey, manualMotion])
  useEffect(
    () => () => {
      imported?.model.native?.dispose()
      if (imported) disposeModel(imported.model.root)
    },
    [imported],
  )
  useEffect(() => {
    setReadout(settings.angle)
  }, [settings.angle])
  async function importFile(file?: File) {
    if (!file) return
    const version = ++request.current
    setError('')
    setLoading('Validating and parsing ' + file.name + '…')
    try {
      if (file.size > maxModelBytes) throw new Error('The file exceeds 40 MB.')
      const { root, clips } = await parseModel(await file.arrayBuffer(), file.name)
      if (!mounted.current || version !== request.current) {
        disposeModel(root)
        return
      }
      const native = clips.some(
        (clip) => Number.isFinite(clip.duration) && clip.duration > 0 && clip.tracks.length,
      )
        ? new NativeAnimation(root, clips)
        : undefined
      setImported({ model: { root, native }, name: file.name })
      setNativeTime(0)
      set(initial, true)
      setCollapsed([])
    } catch (reason) {
      if (mounted.current && version === request.current)
        setError(reason instanceof Error ? reason.message : String(reason))
    } finally {
      if (mounted.current && version === request.current) setLoading('')
    }
  }
  const toggleHidden = (id: string) =>
    set((state) => ({
      hidden: state.hidden.includes(id)
        ? state.hidden.filter((item) => item !== id)
        : [...state.hidden, id],
    }))
  const toolbox = (id: string) => !collapsed.some((parent) => id.startsWith(parent + '.'))
  const measure = (point: Vec) =>
    set((state) => ({ points: state.points.length === 2 ? [point] : [...state.points, point] }))
  const distance =
    settings.points.length === 2
      ? new Vector3(...settings.points[0]).distanceTo(new Vector3(...settings.points[1]))
      : undefined
  const fullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await stage.current?.requestFullscreen()
    } catch {
      setError('Fullscreen is unavailable in this browser.')
    }
  }
  const native = active?.native
  const nativeSelected = !!native?.clips.length && settings.native.mode === 'native'
  const clip = native?.clips[settings.native.clip]
  const motion = Boolean(active?.pose && !nativeSelected)
  function updateNative(patch: Partial<NativeSettings>, assemble = false) {
    set((state) => ({ native: { ...state.native, ...patch }, ...(assemble ? { explode: 0 } : {}) }))
    if (patch.seek) setNativeTime(patch.seek.time)
  }
  const playback = () => set({ playing: !settings.playing, angle: readout })
  const reset = () => {
    set({ ...initial, native: { ...initial.native, seek: { time: 0 } }, fit: settings.fit + 1 }, true)
    setNativeTime(0)
    setReadout(initial.angle)
    setCollapsed([])
  }
  return (
    <section className={'wrap work-page' + (immersive ? ' immersive' : '')}>
      <div className="crumb">
        <Link to={lab ? '/lab' : '/projects'}>{lab ? 'Engineering Lab' : 'Projects'}</Link>
        {project && (
          <>
            {' '}
            / <Link to={'/projects/' + project.slug}>{project.title}</Link>
          </>
        )}{' '}
        / Workspace
      </div>
      <div className="section-head">
        <div>
          <p className="eyebrow">Engineering workspace</p>
          <h1>{imported?.name ?? project?.title ?? 'Local model inspection'}</h1>
        </div>
        <div className="actions">
          <button className="button" onClick={() => input.current?.click()}>
            <Upload size={17} /> Import model
          </button>
          <input
            ref={input}
            type="file"
            accept=".glb,.gltf"
            hidden
            onChange={(event) => {
              void importFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>
      </div>
      <p className="workspace-intro">
        {imported
          ? 'Local session · model stays in this browser · scale inferred from glTF metres'
          : project?.source === 'fixture'
            ? 'Procedural fixture · geometry for demonstration'
            : project
              ? 'Approved web geometry'
              : 'Open a self-contained GLB or glTF up to 40 MB. Models stay in your browser. Native CAD requires offline conversion.'}
        {imported && (
          <button
            onClick={() => {
              setImported(null)
              set(initial, true)
              setCollapsed([])
            }}
          >
            Close local model
          </button>
        )}
      </p>
      {loading && <p role="status">{loading}</p>}
      {error && (
        <div className="notice" role="alert">
          {error} <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}
      <div
        className="workbench"
        ref={stage}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          void importFile(event.dataTransfer.files[0])
        }}
      >
        {active ? (
          <>
            <div className="toolbar" aria-label="Engineering tools">
              <button
                aria-pressed={presentation}
                title="Switch between inspection and grid-free presentation"
                onClick={() => setPresentation(!presentation)}
              >
                {presentation ? 'Presentation mode' : 'Inspection mode'}
              </button>
              <button
                aria-pressed={panels.tree}
                onClick={() => setPanels({ ...panels, tree: !panels.tree })}
              >
                Assembly
              </button>
              <label>
                View{' '}
                <select value={settings.view} onChange={(e) => set({ view: e.target.value as View })}>
                  <option value="iso">Isometric</option>
                  {['Front', 'Rear', 'Left', 'Right', 'Top', 'Bottom'].map((v) => (
                    <option key={v} value={v.toLowerCase()}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => set({ fit: settings.fit + 1 })} title="Fit model">
                <Focus size={17} /> Fit
              </button>
              <button aria-pressed={settings.ortho} onClick={() => set({ ortho: !settings.ortho })}>
                {settings.ortho ? 'Orthographic' : 'Perspective'}
              </button>
              <label>
                Render{' '}
                <select value={settings.mode} onChange={(e) => set({ mode: e.target.value as Mode })}>
                  <option value="shaded">Shaded</option>
                  <option value="edges">Shaded + edges</option>
                  <option value="wireframe">Wireframe</option>
                  <option value="xray">X-ray</option>
                </select>
              </label>
              <button
                aria-pressed={settings.measure}
                onClick={() => set({ measure: !settings.measure, points: [] })}
              >
                Measure
              </button>
              <button
                aria-pressed={panels.properties}
                onClick={() => setPanels({ ...panels, properties: !panels.properties })}
              >
                Properties
              </button>
              <button onClick={reset}>
                <RotateCcw size={15} /> Reset
              </button>
              <label className="viewport-picker">
                Viewports{' '}
                <select
                  value={effectiveLayout}
                  disabled={compact}
                  onChange={(e) => setLayout(Number(e.target.value) as ViewportLayout)}
                >
                  <option value={1}>Single view</option>
                  <option value={2}>Two views</option>
                  <option value={4}>Four views</option>
                </select>
              </label>
              <label>
                Finish{' '}
                <select value={material} onChange={(e) => setMaterial(e.target.value)}>
                  <option value="">Project default</option>
                  {[
                    'Original',
                    'Machined steel',
                    'Satin aluminum',
                    'Graphite',
                    'Brass',
                    'Technical clay',
                  ].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <button aria-pressed={immersive} onClick={() => setImmersive(!immersive)}>
                {immersive ? 'Exit immersive' : 'Immersive'}
              </button>
              <button className="icon" aria-label="Toggle fullscreen" onClick={fullscreen}>
                <Maximize size={17} />
              </button>
            </div>
            <div
              className={
                'work-grid ' +
                (panels.tree ? 'with-tree ' : '') +
                (panels.properties ? 'with-props' : '')
              }
            >
              {panels.tree && (
                <aside className="tree panel">
                  <h2>Assembly tree</h2>
                  <ul>
                    {entries
                      .filter((entry) => toolbox(entry.id))
                      .map(({ id, node, depth }) => (
                        <li key={id} style={{ paddingInlineStart: Math.min(depth, 6) * 9 }}>
                          {entries.some((entry) => entry.parent === id) && (
                            <button
                              className="tree-expand"
                              aria-label={
                                (collapsed.includes(id) ? 'Expand ' : 'Collapse ') + (node.name || id)
                              }
                              onClick={() =>
                                setCollapsed((list) =>
                                  list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
                                )
                              }
                            >
                              {collapsed.includes(id) ? '+' : '−'}
                            </button>
                          )}
                          <button
                            className="tree-select"
                            aria-pressed={settings.selected === id}
                            onClick={() => set({ selected: id })}
                          >
                            {node.name || 'Component ' + id}
                          </button>
                          <button
                            className="tree-eye"
                            aria-label={
                              (settings.hidden.includes(id) ? 'Show ' : 'Hide ') + (node.name || id)
                            }
                            onClick={() => toggleHidden(id)}
                          >
                            {settings.hidden.includes(id) ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </li>
                      ))}
                  </ul>
                  <div className="tree-actions">
                    <button
                      disabled={!settings.selected}
                      onClick={() => set({ isolated: settings.isolated ? '' : settings.selected })}
                    >
                      {settings.isolated ? 'End isolation' : 'Isolate'}
                    </button>
                    <button onClick={() => set({ isolated: '', hidden: [] })}>Show all</button>
                    <button disabled={!settings.selected} onClick={() => set({ selected: '' })}>
                      Clear selection
                    </button>
                  </div>
                </aside>
              )}
              <div className={'viewport viewport-layout-' + effectiveLayout}>
                <Boundary key={imported?.name ?? project?.slug ?? 'local'} fallback={unavailable}>
                  <Viewer
                    unavailable={unavailable}
                    layout={effectiveLayout}
                    presentation={presentation}
                    componentPresets={componentPresets}
                    materialPreset={
                      material ||
                      (imported ? undefined : project?.specifications?.['Workspace material'])
                    }
                    preview={new URLSearchParams(location.search).get('render') === 'fixture'}
                    model={active}
                    entries={entries}
                    settings={settings}
                    onSelect={(selected) => set({ selected })}
                    onMeasure={measure}
                    onAngle={setReadout}
                    onNativeProgress={(time, ended) => {
                      setNativeTime(Math.round(time * 100) / 100)
                      if (ended) updateNative({ playing: false })
                    }}
                  />
                </Boundary>
                {effectiveLayout !== 1 && (
                  <div className="view-comparisons" aria-label="Orthographic comparison views">
                    <div className="primary-tile" />
                    {labels[effectiveLayout].map((label) => (
                      <div key={label}>
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="viewport-tag">
                  <span className="live-dot" />
                  {settings.mode.toUpperCase()} · mm
                </div>
              </div>
              {panels.properties && (
                <aside className="props panel">
                  <h2>Properties</h2>
                  {settings.selected && (
                    <label>
                      Component finish{' '}
                      <select
                        value={componentPresets[settings.selected] ?? ''}
                        onChange={(e) =>
                          setComponentPresets((old) => ({ ...old, [settings.selected]: e.target.value }))
                        }
                      >
                        <option value="">Follow model</option>
                        {[
                          'Original',
                          'Machined steel',
                          'Satin aluminum',
                          'Graphite',
                          'Brass',
                          'Technical clay',
                        ].map((value) => (
                          <option key={value}>{value}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  {activeObject ? (
                    <Properties entry={activeObject} unit={unit} />
                  ) : (
                    <p>Select a component to inspect its transform and mesh bounds.</p>
                  )}
                  <label>
                    Section plane{' '}
                    <select
                      value={settings.section}
                      onChange={(e) => set({ section: e.target.value as Settings['section'] })}
                    >
                      <option value="">Off</option>
                      <option value="x">X</option>
                      <option value="y">Y</option>
                      <option value="z">Z</option>
                    </select>
                  </label>
                  {settings.section && (
                    <label>
                      Plane offset{' '}
                      <input
                        aria-label="Plane offset"
                        type="range"
                        min="-100"
                        max="100"
                        value={settings.cut}
                        onChange={(e) => set({ cut: Number(e.target.value) })}
                      />
                    </label>
                  )}
                  <label>
                    Units{' '}
                    <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
                      {Object.keys(scales).map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  {settings.section && (
                    <>
                      <label>
                        <input
                          type="checkbox"
                          checked={settings.invert}
                          onChange={(e) => set({ invert: e.target.checked })}
                        />{' '}
                        Invert section
                      </label>
                      <p>Visual mesh clipping</p>
                    </>
                  )}
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.grid}
                      onChange={(e) => set({ grid: e.target.checked })}
                    />{' '}
                    Grid
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.axes}
                      onChange={(e) => set({ axes: e.target.checked })}
                    />{' '}
                    Axes
                  </label>
                </aside>
              )}
            </div>
            <div className="work-controls">
              <label>
                Explode{' '}
                <input
                  aria-label="Explosion intensity"
                  type="range"
                  min="0"
                  max="100"
                  value={settings.explode}
                  onChange={(e) => {
                    const explode = Number(e.target.value)
                    set({ explode })
                    if (nativeSelected && explode) updateNative({ playing: false, seek: { time: 0 } })
                  }}
                />
                <output>{settings.explode}%</output>
              </label>
              {native && active.pose && (
                <label>
                  Motion source
                  <select
                    value={settings.native.mode}
                    onChange={(e) => {
                      set({ playing: false })
                      updateNative(
                        {
                          mode: e.target.value === 'manual' ? 'manual' : 'native',
                          playing: false,
                          seek: { time: 0 },
                        },
                        true,
                      )
                    }}
                  >
                    <option value="native">Embedded animation</option>
                    <option value="manual">Engineering motion</option>
                  </select>
                </label>
              )}
              {nativeSelected && native && clip && (
                <>
                  <button
                    onClick={() =>
                      updateNative(
                        {
                          playing: !settings.native.playing,
                          ...(!settings.native.playing &&
                          (settings.explode ||
                            (!settings.native.loop && (native?.time ?? 0) >= clip.duration))
                            ? { seek: { time: 0 } }
                            : {}),
                        },
                        true,
                      )
                    }
                  >
                    {settings.native.playing ? 'Pause animation' : 'Play animation'}
                  </button>
                  <button onClick={() => updateNative({ playing: false, seek: { time: 0 } }, true)}>
                    Reset animation
                  </button>
                  {native.clips.length > 1 ? (
                    <label>
                      Animation clip
                      <select
                        value={settings.native.clip}
                        onChange={(e) =>
                          updateNative(
                            { clip: Number(e.target.value), playing: false, seek: { time: 0 } },
                            true,
                          )
                        }
                      >
                        {native.clips.map((item, index) => (
                          <option key={item.uuid} value={index}>
                            {clipLabel(item, index)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <span>{clipLabel(clip, 0)}</span>
                  )}
                  <label>
                    Timeline
                    <input
                      aria-label="Animation timeline"
                      type="range"
                      min="0"
                      max={clip.duration}
                      step="any"
                      value={Math.min(nativeTime, clip.duration)}
                      onChange={(e) =>
                        updateNative({ playing: false, seek: { time: Number(e.target.value) } }, true)
                      }
                    />
                    <output aria-label="Animation time">
                      {nativeTime.toFixed(2)} / {clip.duration.toFixed(2)} s
                    </output>
                  </label>
                  <label>
                    Playback speed
                    <select
                      value={settings.native.speed}
                      onChange={(e) => updateNative({ speed: Number(e.target.value) })}
                    >
                      {[0.25, 0.5, 1, 1.5, 2].map((speed) => (
                        <option key={speed} value={speed}>
                          {speed}×
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={settings.native.loop}
                      onChange={(e) => updateNative({ loop: e.target.checked })}
                    />{' '}
                    Loop animation
                  </label>
                </>
              )}
              {motion && (
                <>
                  <button onClick={playback}>
                    {settings.playing ? <Pause size={15} /> : <Play size={15} />}{' '}
                    {settings.playing ? 'Pause' : 'Play'}
                  </button>
                  <label>
                    {settings.knuckle ? 'Joint angle' : 'Crank angle'}{' '}
                    <input
                      aria-label={settings.knuckle ? 'Joint angle' : 'Crank angle'}
                      type="range"
                      min={settings.knuckle ? -35 : 0}
                      max={settings.knuckle ? 35 : 360}
                      step=".1"
                      value={readout}
                      onChange={(e) => {
                        const angle = Number(e.target.value)
                        set({ angle, playing: false })
                        setReadout(angle)
                      }}
                    />
                    <output>{readout.toFixed(1)}°</output>
                  </label>
                  <label>
                    RPM{' '}
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={settings.rpm}
                      onChange={(e) => set({ rpm: Math.max(1, Math.min(120, Number(e.target.value))) })}
                    />
                  </label>
                  {project?.fixture === 'hierarchy' && (
                    <label>
                      Knuckle angle{' '}
                      <input
                        type="range"
                        min="-35"
                        max="35"
                        value={settings.secondary}
                        onChange={(e) => set({ secondary: Number(e.target.value) })}
                      />
                      <output>{settings.secondary}°</output>
                    </label>
                  )}
                </>
              )}
              {settings.measure && (
                <p role="status">
                  {distance === undefined
                    ? 'Choose two points on visible mesh surfaces.'
                    : fmt(distance * scales[unit]) + ' ' + unit + ' · approximate mesh distance'}{' '}
                  <button onClick={() => set({ points: [] })}>Clear points</button>
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="dropzone">
            <Box size={48} />
            <h2>{loading ? 'Loading geometry' : 'Open or drop a model'}</h2>
            <p>Self-contained GLB or glTF · up to 40 MB</p>
            <button className="button primary" onClick={() => input.current?.click()}>
              Choose model
            </button>
          </div>
        )}
      </div>
      {motion && (
        <p className="workspace-intro">Kinematic visualization · idealized joints and geometry.</p>
      )}
    </section>
  )
}
function Properties({ entry, unit }: { entry: Entry; unit: Unit }) {
  const { id, node, parent } = entry
  node.updateWorldMatrix(true, true)
  const dimensions = new Box3().setFromObject(node).getSize(new Vector3())
  const position = node.getWorldPosition(new Vector3())
  const rotation = new Euler().setFromQuaternion(node.getWorldQuaternion(new Quaternion()))
  return (
    <dl className="properties">
      <dt>Component</dt>
      <dd>{node.name || id}</dd>
      <dt>Instance / parent</dt>
      <dd>
        {id} / {parent ?? '—'}
      </dd>
      <dt>World position ({unit})</dt>
      <dd>{formatVec(position.multiplyScalar(scales[unit]))}</dd>
      <dt>World rotation (°)</dt>
      <dd>{[rotation.x, rotation.y, rotation.z].map((v) => fmt((v * 180) / Math.PI)).join(' / ')}</dd>
      <dt>Mesh bounds ({unit})</dt>
      <dd>{formatVec(dimensions.multiplyScalar(scales[unit]))}</dd>
    </dl>
  )
}
