import { useEffect, useRef, useState } from 'react'
import {
  Box3,
  Color,
  DirectionalLight,
  HemisphereLight,
  LoadingManager,
  Mesh,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  type Group,
  type Material,
  type Texture,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { validateModel, maxModelBytes } from '@sirtrux/contracts/model'
import { makeFixture, type Fixture } from '../../src/geometry'

function dispose(root: Group) {
  const mats = new Set<Material>()
  const textures = new Set<Texture>()
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return
    node.geometry.dispose()
    for (const mat of Array.isArray(node.material) ? node.material : [node.material]) mats.add(mat)
  })
  for (const mat of mats) {
    for (const child of Object.values(mat)) if (child?.isTexture) textures.add(child)
    mat.dispose()
  }
  for (const texture of textures) texture.dispose()
}
async function loadStagedModel(url: string, name: string, signal: AbortSignal) {
  const response = await fetch(url, { signal: signal, credentials: 'omit' })
  if (!response.ok) throw new Error('Could not load the staged model.')
  if (Number(response.headers.get('content-length')) > maxModelBytes)
    throw new Error('Model exceeds 40 MB.')
  const bytes = await response.arrayBuffer()
  validateModel(bytes, name)
  const manager = new LoadingManager()
  manager.setURLModifier((value) => {
    if (/^(?:data:|blob:)/.test(value)) return value
    throw new Error('External model resources are disabled.')
  })
  return new GLTFLoader(manager).parseAsync(bytes, '')
}
export default function ModelPreview({
  url,
  name,
  fixture,
  onReady,
}: {
  url?: string
  name: string
  fixture?: Fixture
  onReady?: (ready: boolean) => void
}) {
  const surface = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const [metadata, setMetadata] = useState<{ meshes: number; dimensions: string; nodes: string[] }>()
  useEffect(() => {
    const host = surface.current
    if (!host) return
    const controller = new AbortController()
    let model: Group | undefined
    let renderer: WebGLRenderer | undefined
    let orbit: OrbitControls | undefined
    let observer: ResizeObserver | undefined
    async function setup() {
      const imported = url ? await loadStagedModel(url, name, controller.signal) : undefined
      const scene = fixture ? makeFixture(fixture).root : imported?.scene
      if (!scene) throw new Error('No model available.')
      if (controller.signal.aborted) {
        dispose(scene)
        return
      }
      model = scene
      const size = new Box3().setFromObject(scene)
      if (size.isEmpty()) throw new Error('The model has no renderable geometry.')
      const extent = size.getSize(new Vector3()),
        center = size.getCenter(new Vector3())
      const bound = Math.max(0.0001, extent.length())
      let meshes = 0
      const nodes: string[] = []
      scene.traverse((node) => {
        if (node instanceof Mesh) meshes++
        const index = imported?.parser.associations.get(node)?.nodes
        if (index !== undefined && nodes.length < 80)
          nodes.push(index + ' · ' + (node.name || 'Unnamed node'))
      })
      setMetadata({
        meshes,
        dimensions:
          extent
            .toArray()
            .map((value) => value.toPrecision(4))
            .join(' × ') + (fixture ? ' mm' : ' m'),
        nodes,
      })
      const world = new Scene()
      world.background = new Color('#101b29')
      world.add(scene, new HemisphereLight(0xddeeff, 0x28384b, 2.2))
      const key = new DirectionalLight(0xffffff, 2.4)
      key.position.copy(center).add(new Vector3(bound, bound, bound))
      world.add(key)
      renderer = new WebGLRenderer({ antialias: true })
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      host!.append(renderer.domElement)
      const camera = new PerspectiveCamera(40, 1, bound / 1000, bound * 100)
      camera.position.copy(center).add(new Vector3(bound, bound * 0.7, bound))
      orbit = new OrbitControls(camera, renderer.domElement)
      orbit.target.copy(center)
      orbit.update()
      const draw = () => renderer?.render(world, camera)
      orbit.addEventListener('change', draw)
      observer = new ResizeObserver(() => {
        const width = host!.clientWidth,
          height = host!.clientHeight
        if (!width || !height) return
        renderer?.setSize(width, height)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        draw()
        if (!controller.signal.aborted) onReady?.(true)
      })
      observer.observe(host!)
    }
    void setup().catch((reason) => {
      if (!controller.signal.aborted)
        setError(
          onReady
            ? '3D preview unavailable. Check WebGL 2 support. Download for offline inspection. Staging requires a working preview.'
            : reason instanceof Error
              ? reason.message
              : 'Model preview failed.',
        )
    })
    return () => {
      controller.abort()
      observer?.disconnect()
      orbit?.dispose()
      if (model) dispose(model)
      renderer?.domElement.remove()
      renderer?.dispose()
    }
  }, [name, url, fixture, onReady])
  return (
    <div>
      {error && <p role="alert">{error}</p>}
      <div className="studio-model" ref={surface} aria-label="3D model preview" />
      {metadata ? (
        <>
          <p>
            {metadata.meshes} meshes · Bounds {metadata.dimensions}
          </p>
          {!fixture && (
            <details>
              <summary>glTF node indices</summary>
              <ul>
                {metadata.nodes.map((node) => (
                  <li key={node}>{node}</li>
                ))}
              </ul>
            </details>
          )}
        </>
      ) : (
        !error && <p role="status">Loading model preview…</p>
      )}
    </div>
  )
}
