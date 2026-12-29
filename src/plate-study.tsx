import VariantReview from './variant-review'
import { controls, readReview } from './variant'
import { lazy, Suspense, useState, useRef } from 'react'
import { RotateCcw, Download, Move3d } from 'lucide-react'
import { Boundary } from './boundary'
import { layout, standard, type Dimensions } from './flange'
const Model = lazy(() => import('./flange-model'))

function Drawing({ dims }: { dims: Dimensions }) {
  const { radius, pitch, bolts } = layout(dims)
  const t = dims.thickness
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-125 -125 315 255"
      role="img"
      aria-label="Flange front and side views"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      <g stroke="#8391a1" strokeDasharray="7 2 1 2" strokeWidth=".45">
        <circle r={pitch} />
        <path d="M-110 0H178 M0 -105V103" />
      </g>
      {[radius, 42, 38, 32, 24].map((r) => (
        <circle key={r} r={r} />
      ))}
      {bolts.map(({ x, y }, i) => (
        <circle key={i} data-hole="" cx={x} cy={y} r={6} />
      ))}
      <rect x={115} y={-radius} width={t} height={2 * radius} />
      <path d={`M${115 + t} -42h5v4h14v6h3v64h-3v6h-14v4h-5 M${120 + t} -38v76 M${134 + t} -32v64`} />
      <path strokeDasharray="3 2" d={`M115 -24h${t + 22} M115 24h${t + 22}`} />
      <g stroke="#bf7543" strokeWidth=".65">
        <path d={`M${-radius} 0V-107h${2 * radius}V0 M115 ${radius}V107h${t}V${radius}`} />
      </g>
      <g fill="currentColor" stroke="none" fontSize="8" fontFamily="monospace" textAnchor="middle">
        <text y="-112">Ø{dims.diameter} mm</text>
        <text y="116">
          {dims.holes} × Ø12 / PCD {2 * pitch} mm
        </text>
        <text x={115 + t / 2} y="118">
          {t} mm
        </text>
      </g>
    </svg>
  )
}
export default function PlateStudy() {
  const [initial] = useState(() => readReview(window.location.hash))
  const [base, setBase] = useState(initial.base)
  const [dims, setDims] = useState(initial.current)
  const [angle, turn] = useState([0, 0])
  const [drawing, setDrawing] = useState(false)
  const [version, reset] = useState(0)
  const sheet = useRef<HTMLDivElement>(null)
  const [available] = useState(() => {
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      context?.getExtension('WEBGL_lose_context')?.loseContext()
      return Boolean(context)
    } catch {
      return false
    }
  })
  const flat = drawing || !available
  const fallback = (
    <div className="plan">
      <Drawing dims={dims} />
      <small>3D unavailable · Live drawing</small>
    </div>
  )
  function download() {
    const svg = sheet.current?.querySelector('svg')
    if (!svg) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([svg.outerHTML], { type: 'image/svg+xml' }))
    a.download = 'flange-study-' + dims.diameter + 'mm.svg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <section className="instrument" aria-label="Interactive flange study">
      <div className="instrument-head">
        <span>F–01 &nbsp; / &nbsp; Procedural flange</span>
        <div>
          <button disabled={!available} aria-pressed={!flat} onClick={() => setDrawing(false)}>
            3D
          </button>
          <button aria-pressed={flat} onClick={() => setDrawing(true)}>
            Drawing
          </button>
        </div>
      </div>
      <div
        className="turntable"
        role="group"
        tabIndex={flat ? undefined : 0}
        aria-label={flat ? 'Flange drawing' : 'Flange model. Drag or use arrow keys to rotate.'}
        onKeyDown={(e) => {
          if (flat || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
          e.preventDefault()
          turn(([x, y]) => [
            x + (e.key === 'ArrowUp' ? -0.15 : e.key === 'ArrowDown' ? 0.15 : 0),
            y + (e.key === 'ArrowLeft' ? -0.15 : e.key === 'ArrowRight' ? 0.15 : 0),
          ])
        }}
      >
        <div className="plan" hidden={!flat} ref={sheet}>
          <Drawing dims={dims} />
        </div>
        {!flat && (
          <Boundary fallback={fallback}>
            <Suspense
              fallback={
                <div className="plan">
                  <Drawing dims={dims} />
                </div>
              }
            >
              <Model angle={angle} key={version} dims={dims} fallback={fallback} />
            </Suspense>
          </Boundary>
        )}
      </div>
      <div className="legend">
        <span>
          {flat ? (
            available ? (
              'Illustrative views · mm'
            ) : (
              'WebGL unavailable · Live drawing'
            )
          ) : (
            <>
              <Move3d size={16} /> Drag to rotate
            </>
          )}
        </span>
        {flat ? (
          <button onClick={download}>
            <Download size={14} /> Save SVG
          </button>
        ) : (
          <span>
            {dims.holes} × Ø12 &nbsp; / &nbsp; PCD {dims.diameter - 32} mm
          </span>
        )}
      </div>
      <div className="adjust">
        {controls.map(([key, label, min, max, step]) => (
          <label key={key}>
            {label}
            <span aria-hidden="true">
              {dims[key]}
              {key !== 'holes' ? ' mm' : ''}
            </span>
            <input
              aria-label={label}
              type="range"
              aria-valuetext={String(dims[key]) + (key === 'holes' ? ' holes' : ' mm')}
              min={min}
              max={max}
              step={step}
              value={dims[key]}
              onChange={(e) => setDims({ ...dims, [key]: e.target.valueAsNumber })}
            />
          </label>
        ))}
        <button
          title="Reset dimensions and view"
          aria-label="Reset dimensions and view"
          onClick={() => {
            turn([0, 0])
            setBase(standard)
            setDims(standard)
            reset((v) => v + 1)
            setDrawing(false)
          }}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      <VariantReview
        base={base}
        current={dims}
        pin={() => setBase(dims)}
        swap={() => {
          setBase(dims)
          setDims(base)
        }}
        open={initial.open}
      />{' '}
    </section>
  )
}
