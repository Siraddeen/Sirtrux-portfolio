import { Canvas, events, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { OrbitControls, GizmoHelper, GizmoViewport } from '@react-three/drei'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import type { OrbitControls as Controls } from 'three-stdlib'
import { ViewportLayoutRenderer, type ViewportLayout } from './viewport-layout'
import StudioLighting from './studio-lighting'
import { advanceAngle } from './engineering'
import type { NativeAnimation } from './native-animation'

const views = {
  iso: [1, 0.75, 1.55],
  front: [0, 0, 1],
  rear: [0, 0, -1],
  left: [-1, 0, 0],
  right: [1, 0, 0],
  top: [0, 1, 0.0001],
  bottom: [0, -1, 0.0001],
} as const
export type View = keyof typeof views
export type Mode = 'shaded' | 'wireframe' | 'edges' | 'xray'
export type Vec = [number, number, number]
export interface Entry {
  id: string
  node: T.Object3D
  parent?: string
  depth: number
}
export interface Model {
  root: T.Group
  pose?: (angle: number, secondary: number) => void
  native?: NativeAnimation
}
export interface NativeSettings {
  mode: 'native' | 'manual'
  clip: number
  seek: { time: number }
  playing: boolean
  speed: number
  loop: boolean
}
export interface Settings {
  native: NativeSettings
  view: View
  fit: number
  ortho: boolean
  mode: Mode
  grid: boolean
  axes: boolean
  selected: string
  hidden: string[]
  isolated: string
  explode: number
  section: '' | 'x' | 'y' | 'z'
  cut: number
  invert: boolean
  measure: boolean
  points: Vec[]
  playing: boolean
  rpm: number
  angle: number
  secondary: number
  knuckle: boolean
}
export const defaults: Settings = {
  native: { mode: 'native', clip: 0, seek: { time: 0 }, playing: false, speed: 1, loop: true },
  view: 'iso',
  fit: 0,
  ortho: false,
  mode: 'shaded',
  grid: true,
  axes: false,
  selected: '',
  hidden: [],
  isolated: '',
  explode: 0,
  section: '',
  cut: 0,
  invert: false,
  measure: false,
  points: [],
  playing: false,
  rpm: 24,
  angle: 42,
  secondary: 18,
  knuckle: false,
}
export function assembly(root: T.Object3D) {
  const entries: Entry[] = []
  const walk = (node: T.Object3D, id: string, depth: number, parent?: string) => {
    entries.push({ id, node, depth, parent })
    node.children.forEach((child, i) => walk(child, id + '.' + (i + 1), depth + 1, id))
  }
  walk(root, '1', 0)
  return entries
}
const io = new T.Vector3()
function CameraRig({
  bounds,
  settings,
  layout,
}: {
  bounds: T.Box3
  settings: Settings
  layout: ViewportLayout
}) {
  const controls = useRef<Controls>(null)
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    const center = bounds.getCenter(new T.Vector3())
    const radius = Math.max(1, bounds.getBoundingSphere(new T.Sphere()).radius)
    const width = layout === 1 ? size.width : size.width / 2
    const height = layout === 4 ? size.height / 2 : size.height
    const aspect = width / Math.max(height, 1)
    if (camera instanceof T.PerspectiveCamera) camera.aspect = aspect
    const vfov = T.MathUtils.degToRad(36)
    const halfAngle = Math.min(vfov / 2, Math.atan(Math.tan(vfov / 2) * aspect))
    const distance = (radius / Math.sin(halfAngle)) * 1.03
    camera.position
      .copy(center)
      .addScaledVector(io.fromArray(views[settings.view]).normalize(), distance)
    camera.up.set(0, 1, 0)
    if (camera instanceof T.OrthographicCamera) {
      camera.left = -width / 2
      camera.right = width / 2
      camera.top = height / 2
      camera.bottom = -height / 2
      camera.zoom = Math.min(width, height) / (radius * 2.22)
    }
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    controls.current?.target.copy(center)
    controls.current?.update()
  }, [bounds, camera, layout, settings.fit, settings.view, size.height, size.width])
  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.12} />
}
const appearance: Record<string, { color: string; metalness: number; roughness: number }> = {
  'Machined steel': { color: '#9cabb8', metalness: 0.55, roughness: 0.32 },
  'Satin aluminum': { color: '#b8c4cc', metalness: 0.36, roughness: 0.51 },
  Brass: { color: '#bb8a4b', metalness: 0.57, roughness: 0.39 },
  'Technical clay': { color: '#bbb7a9', metalness: 0, roughness: 0.79 },
  Graphite: { color: '#455265', metalness: 0.24, roughness: 0.68 },
}
function Scene({
  model,
  entries,
  settings,
  preview,
  materialPreset,
  componentPresets,
  presentation,
  layout,
  onSelect,
  onMeasure,
  onAngle,
  onNativeProgress,
}: {
  model: Model
  entries: Entry[]
  settings: Settings
  materialPreset?: string
  presentation?: boolean
  componentPresets?: Record<string, string>
  layout: ViewportLayout
  preview: boolean
  onSelect?: (id: string) => void
  onMeasure?: (point: Vec) => void
  onAngle?: (angle: number) => void
  onNativeProgress?: (time: number, ended: boolean) => void
}) {
  const { root, native } = model
  const nativeSelected = native && settings.native.mode === 'native'
  const pose = nativeSelected ? undefined : model.pose
  const nativeActive = nativeSelected && !settings.explode ? native : undefined
  const nativeFrame = useRef(0)
  const nativeWasPlaying = useRef(false)
  const invalidate = useThree((state) => state.invalidate)
  const hover = useRef('')
  const wasPlaying = useRef(false)
  useLayoutEffect(() => {
    invalidate()
  }, [invalidate, settings, root, materialPreset, componentPresets])
  const box = useMemo(() => native?.bounds ?? new T.Box3().setFromObject(root), [root, native])
  const center = useMemo(() => box.getCenter(new T.Vector3()), [box])
  const span = useMemo(() => Math.max(15, box.getSize(new T.Vector3()).length()), [box])
  const comparisonBounds = useMemo(
    () => box.clone().expandByScalar((span * 0.42 * settings.explode) / 100),
    [box, span, settings.explode],
  )
  const plane = useMemo(() => new T.Plane(), [])
  const transform = useMemo(
    () =>
      entries.map((entry) => ({
        ...entry,
        base: native?.rest.get(entry.node)?.position ?? entry.node.position.clone(),
        rotation: native?.rest.get(entry.node)?.rotation ?? entry.node.quaternion.clone(),
        direction: entry.node.userData.explode
          ? new T.Vector3().fromArray(entry.node.userData.explode as number[])
          : (native?.rest.get(entry.node)?.position ?? entry.node.position)
              .clone()
              .sub(entry.node.parent === root ? root.worldToLocal(center.clone()) : new T.Vector3())
              .normalize()
              .multiplyScalar(span * 0.18),
      })),
    [entries, root, center, span, native],
  )
  useLayoutEffect(
    () => () => {
      for (const entry of transform) {
        if (!native) {
          entry.node.position.copy(entry.base)
          entry.node.quaternion.copy(entry.rotation)
        }
        entry.node.visible = true
      }
    },
    [transform, native],
  )
  const nodeIds = useMemo(() => new Map(entries.map(({ id, node }) => [node, id])), [entries])
  const angle = useRef(settings.angle)

  useEffect(() => {
    angle.current = settings.angle
  }, [settings.angle])
  const frame = useRef(0)
  const phase = useRef(0)
  useEffect(() => {
    if (!settings.playing) phase.current = 0
  }, [settings.playing])
  const materialState = useMemo(
    () => new Map<T.Mesh, { materials: T.Material[]; source: T.Material[]; edges?: T.LineSegments }>(),
    [],
  )
  useLayoutEffect(() => {
    const records = materialState
    for (const { node } of entries) {
      if (!(node instanceof T.Mesh)) continue
      const source = [node.material].flat() as T.Material[]
      const materials = source.map((item) => item.clone())
      node.material = Array.isArray(node.material) ? materials : materials[0]
      records.set(node, { materials, source })
    }
    return () => {
      for (const [node, { materials, source, edges }] of records) {
        node.material = Array.isArray(node.material) ? source : source[0]
        materials.forEach((item) => item.dispose())
        if (edges) {
          node.remove(edges)
          edges.geometry.dispose()
          ;(edges.material as T.Material).dispose()
        }
      }
      records.clear()
    }
  }, [entries, materialState])
  useFrame((_, delta) => {
    if (nativeActive) {
      const { clip, seek, playing, speed, loop } = settings.native
      const ended = nativeActive.frame(
        clip,
        seek,
        playing && nativeWasPlaying.current ? delta : 0,
        speed,
        loop,
      )
      nativeWasPlaying.current = playing
      if (playing && !ended) invalidate()
      nativeFrame.current += delta
      if (!playing || ended || nativeFrame.current >= 0.08) {
        onNativeProgress?.(nativeActive.time, ended && playing)
        nativeFrame.current = 0
      }
    } else {
      native?.leave()
      nativeWasPlaying.current = false
    }
    if (settings.playing && pose) {
      invalidate()
      if (!wasPlaying.current) delta = 0
      wasPlaying.current = true
      if (settings.knuckle) {
        phase.current += (delta * settings.rpm * Math.PI) / 30
        angle.current = Math.sin(phase.current) * 35
      } else angle.current = advanceAngle(angle.current, settings.rpm, delta)
      frame.current += delta
      if (frame.current >= 0.08) {
        onAngle?.(Number(angle.current.toFixed(1)))
        frame.current = 0
      }
    } else {
      wasPlaying.current = false
      angle.current = settings.angle
    }
    if (settings.section) {
      plane.normal.set(
        Number(settings.section === 'x'),
        Number(settings.section === 'y'),
        Number(settings.section === 'z'),
      )
      plane.constant = -center.dot(plane.normal) - ((settings.cut / 100) * span) / 2
      if (settings.invert) plane.negate()
    }
    if (!nativeActive) {
      for (const entry of transform) entry.node.position.copy(entry.base)
      pose?.(angle.current, settings.secondary)
    }
    for (const entry of transform) {
      const { id, node, direction } = entry
      if (entry.depth > 0 && settings.explode && (!pose || entry.depth === 1)) {
        const factor = (node.parent?.getWorldScale(io).length() ?? Math.sqrt(3)) / Math.sqrt(3) || 1
        node.position.addScaledVector(direction, settings.explode / 100 / (factor > 1 ? factor : 1))
      }
      const isolated = settings.isolated
      node.visible =
        !settings.hidden.includes(id) &&
        (!isolated || isolated === id || isolated.startsWith(id + '.') || id.startsWith(isolated + '.'))
      if (!(node instanceof T.Mesh)) continue
      const record = materialState.get(node)
      if (!record) continue
      const clipping = settings.section ? [plane] : []
      const highlight =
        settings.selected && (id === settings.selected || id.startsWith(settings.selected + '.'))
      record.materials.forEach((material, index) => {
        const source = record.source[index]
        if (material instanceof T.MeshStandardMaterial) {
          if (source instanceof T.MeshStandardMaterial) {
            const finish = componentPresets?.[id] || materialPreset
            const preset = finish && Object.hasOwn(appearance, finish) ? appearance[finish] : undefined
            material.color.copy(source.color)
            material.metalness = source.metalness
            material.roughness = source.roughness
            if (preset) {
              material.color.set(preset.color)
              material.metalness = preset.metalness
              material.roughness = preset.roughness
            }
          }
          material.wireframe = settings.mode === 'wireframe'
          if (source instanceof T.MeshStandardMaterial) {
            material.emissive.copy(source.emissive)
            if (highlight) material.emissive.set('#22668e')
            else if (hover.current === id) material.emissive.set('#143347')
          }
        }
        material.transparent = settings.mode === 'xray' || source.transparent
        material.opacity = settings.mode === 'xray' ? 0.28 : source.opacity
        material.depthWrite = settings.mode !== 'xray' && source.depthWrite
        material.clippingPlanes = clipping
      })
      if (settings.mode === 'edges' && !record.edges) {
        record.edges = new T.LineSegments(
          new T.EdgesGeometry(node.geometry, 30),
          new T.LineBasicMaterial({ color: '#243646', transparent: true, opacity: 0.75 }),
        )
        node.add(record.edges)
      }
      if (record.edges) {
        record.edges.visible = settings.mode === 'edges'
        ;(record.edges.material as T.Material).clippingPlanes = clipping
      }
    }
  })
  const click = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 4 || !(event.object instanceof T.Mesh)) return
    for (let node: T.Object3D | null = event.object; node; node = node.parent) if (!node.visible) return
    if (settings.section && plane.distanceToPoint(event.point) < 0) return
    event.stopPropagation()
    if (settings.measure) onMeasure?.(event.point.toArray() as Vec)
    else onSelect?.(nodeIds.get(event.object) ?? '')
  }
  return (
    <>
      <color attach="background" args={[presentation ? '#181d23' : preview ? '#171d24' : '#10171e']} />
      <StudioLighting />
      <ambientLight intensity={0.32} />
      <hemisphereLight args={['#e3eef2', '#43464a', 0.62]} />
      <directionalLight
        color="#e5f4ff"
        intensity={2.3}
        position={[center.x - 45, center.y + 100, center.z + 125]}
      />
      <directionalLight
        color="#bbd8eb"
        intensity={1.6}
        position={[center.x + 150, center.y + 40, center.z - 85]}
      />
      <directionalLight
        color="#d9dce0"
        intensity={0.52}
        position={[center.x - 70, center.y - 125, center.z + 30]}
      />
      <primitive
        object={root}
        onClick={click}
        onPointerMove={(event: ThreeEvent<PointerEvent>) => {
          const id = nodeIds.get(event.object) ?? ''
          if (hover.current !== id) {
            hover.current = id
            invalidate()
          }
        }}
        onPointerOut={() => {
          if (hover.current) {
            hover.current = ''
            invalidate()
          }
        }}
        dispose={null}
      />
      {settings.grid && !presentation && (
        <gridHelper
          args={[span * 3, 42, '#385777', '#253b50']}
          position={[center.x, box.min.y - span * 0.07, center.z]}
        />
      )}
      {settings.axes && !presentation && <axesHelper args={[span / 3]} />}
      {settings.points.map((point, index) => (
        <mesh key={index} position={point}>
          <sphereGeometry args={[span * 0.012, 12, 8]} />
          <meshBasicMaterial color="#56d9ff" depthTest={false} />
        </mesh>
      ))}
      {settings.points.length === 2 && (
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[new Float32Array(settings.points.flat()), 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#56d9ff" depthTest={false} />
        </lineSegments>
      )}
      <CameraRig bounds={layout === 1 ? box : comparisonBounds} settings={settings} layout={layout} />
      {layout !== 1 && <ViewportLayoutRenderer layout={layout} bounds={comparisonBounds} />}
      {!preview && !presentation && layout === 1 && (
        <GizmoHelper alignment="bottom-right" margin={[65, 65]}>
          <GizmoViewport axisColors={['#d66c69', '#61b287', '#68a8db']} labelColor="#fff" />
        </GizmoHelper>
      )}
    </>
  )
}
export default function Viewer({
  model,
  entries,
  settings,
  onSelect,
  onMeasure,
  onAngle,
  onNativeProgress,
  unavailable,
  preview = false,
  layout = 1,
  materialPreset,
  componentPresets,
  presentation,
}: {
  model: Model
  entries: Entry[]
  settings: Settings
  materialPreset?: string
  presentation?: boolean
  componentPresets?: Record<string, string>
  layout?: ViewportLayout
  unavailable?: React.ReactNode
  preview?: boolean
  onSelect?: (id: string) => void
  onMeasure?: (point: Vec) => void
  onAngle?: (angle: number) => void
  onNativeProgress?: (time: number, ended: boolean) => void
}) {
  const currentLayout = useRef(layout)
  currentLayout.current = layout
  return (
    <Canvas
      key={String(settings.ortho)}
      events={(store) => {
        const base = events(store)
        return {
          ...base,
          compute: (event, state) => {
            const layout = currentLayout.current
            if (layout === 1) {
              base.compute?.(event, state)
              return
            }
            const width = state.size.width / 2
            const height = state.size.height / (layout === 4 ? 2 : 1)
            state.pointer.set((event.offsetX / width) * 2 - 1, (-event.offsetY / height) * 2 + 1)
            state.raycaster.setFromCamera(state.pointer, state.camera)
          },
          filter: (hits, state) =>
            Math.abs(state.pointer.x) > 1 || Math.abs(state.pointer.y) > 1 ? [] : hits,
        }
      }}
      orthographic={settings.ortho}
      dpr={[1, 1.75]}
      frameloop="demand"
      fallback={
        unavailable ?? <p className="viewport-fallback">WebGL is unavailable in this browser.</p>
      }
      camera={{ near: 0.01, far: 1000000, fov: 36, position: [0, 0, 250] }}
      gl={{
        antialias: true,
        localClippingEnabled: true,
        preserveDrawingBuffer: preview,
        toneMapping: T.AgXToneMapping,
        outputColorSpace: T.SRGBColorSpace,
      }}
      onPointerMissed={() => {
        if (!settings.measure) onSelect?.('')
      }}
    >
      <Scene
        model={model}
        entries={entries}
        settings={settings}
        preview={preview}
        layout={layout}
        materialPreset={materialPreset}
        componentPresets={componentPresets}
        presentation={presentation}
        onSelect={onSelect}
        onMeasure={onMeasure}
        onAngle={onAngle}
        onNativeProgress={onNativeProgress}
      />
    </Canvas>
  )
}
