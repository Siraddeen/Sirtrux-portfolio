import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { checkSource, MiB, neutral, profiles, units, type Job, type Prepared } from './prepare'
import './preparation.css'
const Preview = lazy(() => import('./model-preview'))
const bytes = (n: number) => n.toLocaleString('en-US') + ' bytes'
const cad = import.meta.env.DEV
const options = [
  ['GLB / glTF', 'Already prepared? Use the existing model field below. Embed all resources.'],
  [
    'STL / OBJ',
    'Convert a triangle mesh or OBJ faces here. Confirm units and vertical axis. Materials, textures and curves are not imported.',
  ],
  [
    'STEP / STP',
    cad
      ? 'Local OpenCascade tessellation. For an existing FreeCAD package use Legacy conversion tools below.'
      : 'Convert offline with the FreeCAD package tool, then use Legacy conversion tools below.',
  ],
  [
    'IGES / IGS / BREP',
    cad
      ? 'Local OpenCascade surface tessellation. Confirm BREP units. Wire-only data is unsupported.'
      : 'Export a triangulated STL or OBJ locally.',
  ],
  [
    'CATPart / CATProduct',
    'In CATIA, resolve assembly links and export STEP if your license supports it, or export STL. Check all instances after conversion.',
  ],
  [
    'AutoCAD DWG',
    'Export 3D solids to STL where available. For 2D drawings plot a PDF. No direct DWG import.',
  ],
  [
    'CATDrawing / DXF',
    'Export a PDF locally and use Technical PDF below. No direct drawing conversion.',
  ],
]
export default function ModelPreparation({
  occupied,
  onStage,
}: {
  occupied: boolean
  onStage: (file: File) => Promise<boolean>
}) {
  const picker = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [unit, setUnit] = useState<Job['unit']>('mm')
  const [profile, setProfile] = useState<Job['profile']>('Balanced')
  const [zUp, setUp] = useState(true)
  const [result, setResult] = useState<Prepared>()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [approved, approve] = useState(false)
  const [ready, setReady] = useState(false)
  const [url, setUrl] = useState('')
  const running = useRef<Worker | null>(null)
  const timeout = useRef<number | undefined>(undefined)
  const ext = file?.name.split('.').pop()?.toLowerCase() ?? ''
  const isCad = neutral.includes(ext)
  const scaled = isCad && ext !== 'brep'
  useEffect(
    () => () => {
      running.current?.terminate()
      window.clearTimeout(timeout.current)
    },
    [],
  )
  useEffect(() => {
    if (!result) return
    const object = URL.createObjectURL(result.file)
    setUrl(object)
    return () => URL.revokeObjectURL(object)
  }, [result])
  function clear() {
    running.current?.terminate()
    running.current = null
    window.clearTimeout(timeout.current)
    setPending(false)
    setResult(undefined)
    setUrl('')
    setError('')
    approve(false)
    setReady(false)
  }
  function reset() {
    if (picker.current) picker.current.value = ''
    clear()
    setFile(undefined)
  }
  function prepare() {
    if (!file) return
    clear()
    try {
      const worker = new Worker(new URL('./prepare-worker.ts', import.meta.url), { type: 'module' })
      running.current = worker
      setPending(true)
      function finish(message: string, data?: Prepared) {
        if (worker !== running.current) return
        clear()
        setError(message)
        setResult(data)
      }
      worker.onmessage = ({ data }) => (data.error ? finish(data.error) : finish('', data))
      worker.onerror = () =>
        finish('Local reader unavailable. Try a smaller export or the offline workflow.')
      timeout.current = window.setTimeout(
        () => finish('Conversion timed out. Try a coarser or smaller source.'),
        90000,
      )
      worker.postMessage({ file, unit, profile, zUp })
    } catch {
      clear()
      setError('Could not start the local converter.')
    }
  }
  return (
    <div className="wide prep">
      <div className="prep-head">
        <h3>Prepare a display model</h3>
        <span>Local conversion</span>
      </div>
      <p>
        Choose a trusted file. The source stays on this device. Only a reviewed GLB can be staged here.
      </p>
      <details>
        <summary>Format guide · CATIA, AutoCAD and neutral exports</summary>
        <dl>
          {options.map(([name, description]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        {cad && (
          <small>
            Local development reader · occt-import-js 0.0.23 (LGPL-2.1). Neutral formats are excluded
            from release builds.
          </small>
        )}
      </details>
      <div className="prep-options">
        <label>
          Local source
          <input
            type="file"
            ref={picker}
            disabled={pending}
            accept={cad ? '.stl,.obj,.step,.stp,.igs,.iges,.brep' : '.stl,.obj'}
            onChange={(e) => {
              const next = e.target.files?.[0]
              clear()
              setFile(undefined)
              if (!next) return
              try {
                checkSource(next, cad)
                setFile(next)
                setUnit('mm')
                setProfile('Balanced')
                setUp(!/\.obj$/i.test(next.name))
              } catch (e) {
                if (picker.current) picker.current.value = ''
                setError((e as Error).message)
              }
            }}
          />
        </label>
        {file && !scaled && (
          <label>
            Source units
            <select
              disabled={pending}
              value={unit}
              onChange={(e) => {
                clear()
                setUnit(e.target.value as Job['unit'])
              }}
            >
              {Object.keys(units).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        )}
        {file && (
          <label>
            Source up axis
            <select
              disabled={pending}
              value={zUp ? 'Z' : 'Y'}
              onChange={(e) => {
                clear()
                setUp(e.target.value === 'Z')
              }}
            >
              <option>Z</option>
              <option>Y</option>
            </select>
          </label>
        )}
        {isCad && (
          <label>
            Tessellation
            <select
              disabled={pending}
              value={profile}
              onChange={(e) => {
                clear()
                setProfile(e.target.value as Job['profile'])
              }}
            >
              {Object.entries(profiles).map(([name, v]) => (
                <option key={name} value={name}>
                  {name} · {v} {scaled ? 'mm' : unit}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p>
        {cad ? 'STEP, STP, IGES, IGS, BREP and STL' : 'STL'} up to 20 MiB · OBJ up to 8 MiB · 400,000
        triangles maximum.
      </p>
      {file && (
        <>
          <p>
            {file.name} · {bytes(file.size)}
            {scaled ? ' · Reader output in mm' : ''}
          </p>
          <div className="prep-actions">
            {!pending && !result && (
              <button type="button" onClick={prepare}>
                Convert locally
              </button>
            )}
            <button type="button" onClick={reset}>
              {pending ? 'Cancel conversion' : 'Reset preparation'}
            </button>
          </div>
        </>
      )}
      {pending && <p role="status">Preparing and reopening the GLB…</p>}
      {error && <p role="alert">{error}</p>}
      {result && url && (
        <div className="prepared">
          <h4>Reopened GLB · {bytes(result.file.size)}</h4>
          <p>
            {result.triangles.toLocaleString('en-US')} triangles · Bounds{' '}
            {result.bounds.map((n) => Number((n * 1000).toPrecision(6))).join(' × ')} mm · Y up
          </p>
          <p>
            {file && (
              <>
                {bytes(Math.abs(file.size - result.file.size))}{' '}
                {result.file.size <= file.size ? 'smaller' : 'larger'} than this input.{' '}
              </>
            )}
            {result.file.size > 5 * MiB ? 'Above the 5 MiB target. Consider a coarser export. ' : ''}32
            MiB preparation limit. About {Math.floor(1e9 / result.file.size).toLocaleString('en-US')}{' '}
            similar files per empty 1 GB. Actual free space is unknown.
          </p>
          <Suspense fallback={<p>Loading preview…</p>}>
            <Preview onReady={setReady} key={url} name={result.file.name} url={url} />
          </Suspense>
          <p>
            Display mesh only. Check dimensions, orientation, missing features and all parts.
            Tessellation can change details. No native edit history, assembly hierarchy or motion is
            retained.
          </p>
          {occupied ? (
            <p>Model slot occupied. Use a new project or clear a staged model separately.</p>
          ) : (
            <label className="prep-approve">
              <input
                disabled={!ready}
                type="checkbox"
                checked={approved}
                onChange={(e) => approve(e.target.checked)}
              />
              I reviewed this GLB and approve its geometry for public display.
            </label>
          )}
          <div className="prep-actions">
            <a href={url} download={result.file.name}>
              Download GLB
            </a>
            <button
              className="primary"
              type="button"
              disabled={occupied || !approved || !ready}
              onClick={async () => {
                if (await onStage(result.file)) reset()
                else setError('Staging failed. Check the editor message.')
              }}
            >
              Stage reviewed GLB
            </button>
          </div>
          <p>
            Staging stores the GLB immediately. Save the draft to retain its reference. Publication is
            separate.
          </p>
        </div>
      )}
    </div>
  )
}
