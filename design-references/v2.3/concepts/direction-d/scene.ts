import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { makeFixture, disposeModel } from '../../../../src/geometry'

const query = new URLSearchParams(location.search)
const baseline = query.get('lighting') === 'baseline'
const host = document.querySelector<HTMLElement>('[data-scene]')!
const { root } = makeFixture('fastener')
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(34, 1, 0.1, 2500)
const renderer = new T.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
})
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
renderer.outputColorSpace = T.SRGBColorSpace
renderer.toneMapping = baseline ? T.ACESFilmicToneMapping : T.AgXToneMapping
renderer.toneMappingExposure = baseline ? 1 : 0.98
host.append(renderer.domElement)
renderer.domElement.setAttribute('aria-label', 'Procedural fastener assembly')
if (baseline) renderer.setClearColor('#111c29', 1)
scene.add(root)
const controls = new OrbitControls(camera, renderer.domElement)
controls.enablePan = false
controls.enableZoom = host.dataset.interactive === 'true'
controls.enabled = host.dataset.interactive === 'true'
const bounding = new T.Box3().setFromObject(root)
const center = bounding.getCenter(new T.Vector3())
controls.target.copy(center)
const angle = new T.Vector3(1, 0.56, 1.04).normalize()
const materials = new Map<
  T.MeshStandardMaterial,
  { color: T.Color; metalness: number; roughness: number; emissive: T.Color }
>()
root.traverse((node) => {
  if (node instanceof T.Mesh && node.material instanceof T.MeshStandardMaterial) {
    const m = node.material
    materials.set(m, {
      color: m.color.clone(),
      metalness: m.metalness,
      roughness: m.roughness,
      emissive: m.emissive.clone(),
    })
  }
})
const parts = root.children.map((node) => ({
  node,
  position: node.position.clone(),
  offset: new T.Vector3().fromArray(node.userData.explode ?? [0, 0, 0]),
}))
const grid = new T.GridHelper(340, 25, '#344b60', '#243746')
grid.position.y = bounding.min.y - 4
grid.visible = baseline
scene.add(grid)
const lights = new T.Group()
scene.add(lights)
const directional = (color: string, intensity: number, position: [number, number, number]) => {
  const light = new T.DirectionalLight(color, intensity)
  light.position.set(...position)
  return light
}
if (baseline) {
  lights.add(
    new T.AmbientLight(0xffffff, 1.7),
    new T.HemisphereLight('#c9e7ff', '#665244', 1.6),
    directional('#e5f4ff', 3.8, [-45, 100, 125]),
    directional('#5199d4', 2.4, [150, 40, -85]),
    directional('#d0a57e', 1.1, [-70, -125, 30]),
  )
} else {
  const env = new RoomEnvironment()
  const generator = new T.PMREMGenerator(renderer)
  scene.environment = generator.fromScene(env, 0.022).texture
  scene.environmentIntensity = 0.9
  scene.environmentRotation.y = 0.45
  env.dispose()
  generator.dispose()
  lights.add(directional('#ffffff', 2.3, [-70, 105, 130]), directional('#bbd8eb', 2.1, [80, 30, -90]))
  // A soft grounding cue. This is a projected brush, not physical ambient occlusion.
  const data = document.createElement('canvas')
  data.width = data.height = 128
  const ctx = data.getContext('2d')!
  const gradient = ctx.createRadialGradient(64, 64, 5, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(0,0,0,0.55)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  const brush = new T.CanvasTexture(data)
  const floor = new T.Mesh(
    new T.PlaneGeometry(130, 215),
    new T.MeshBasicMaterial({ map: brush, transparent: true, depthWrite: false }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(center.x, bounding.min.y - 1, center.z)
  scene.add(floor)
}
const render = () => renderer.render(scene, camera)
const material = document.querySelector<HTMLSelectElement>('#finish')
const explode = document.querySelector<HTMLInputElement>('#explode')
const status = document.querySelector<HTMLElement>('#status')
let selected: T.Object3D | undefined
function apply() {
  const amount = Number(explode?.value ?? query.get('explode') ?? 0) / 100
  parts.forEach(({ node, position, offset }) =>
    node.position.copy(position).addScaledVector(offset, amount),
  )
  const look = material?.value ?? query.get('finish') ?? 'original'
  for (const [m, original] of materials) {
    m.color.copy(original.color)
    m.roughness = original.roughness
    m.metalness = original.metalness
    m.emissive.copy(original.emissive)
    if (look === 'steel') {
      m.color.set('#9fa9b2')
      m.metalness = 0.91
      m.roughness = 0.24
    }
  }
  selected?.traverse((node) => {
    if (node instanceof T.Mesh && node.material instanceof T.MeshStandardMaterial)
      node.material.emissive.set('#17414a')
  })
  render()
}
if (material) material.value = query.get('finish') ?? 'original'
if (explode) explode.value = query.get('explode') ?? '0'
material?.addEventListener('change', apply)
explode?.addEventListener('input', apply)
document.querySelectorAll<HTMLButtonElement>('[data-part]').forEach((button, index) =>
  button.addEventListener('click', () => {
    selected = selected === parts[index]?.node ? undefined : parts[index]?.node
    document
      .querySelectorAll('[data-part]')
      .forEach((part, i) => part.setAttribute('aria-pressed', String(parts[i]?.node === selected)))
    if (status) status.textContent = selected?.name ?? 'No part selected'
    apply()
  }),
)
document.querySelector('#mode')?.addEventListener('click', (event) => {
  grid.visible = !grid.visible
  const button = event.currentTarget as HTMLButtonElement
  button.textContent = grid.visible ? 'Inspection' : 'Presentation'
  button.setAttribute('aria-pressed', String(grid.visible))
  render()
})
let measure = false
const points: T.Vector3[] = []
const ray = new T.Raycaster()
document.querySelector('#measure')?.addEventListener('click', (event) => {
  measure = !measure
  points.length = 0
  ;(event.currentTarget as HTMLButtonElement).setAttribute('aria-pressed', String(measure))
  if (status) status.textContent = measure ? 'Select two points on the model' : 'Measurement cleared'
})
renderer.domElement.addEventListener('click', (event) => {
  if (!measure) return
  const rect = renderer.domElement.getBoundingClientRect()
  ray.setFromCamera(
    new T.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    ),
    camera,
  )
  const hit = ray.intersectObject(root, true)[0]
  if (!hit) return
  if (points.length === 2) points.length = 0
  points.push(hit.point)
  if (status)
    status.textContent =
      points.length === 2
        ? points[0].distanceTo(points[1]).toFixed(2) + ' mm · mesh approximation'
        : 'Select a second point'
})
controls.addEventListener('change', render)
const observer = new ResizeObserver(() => {
  const { clientWidth: w, clientHeight: h } = host
  if (!w || !h) return
  renderer.setSize(w, h)
  camera.aspect = w / h
  camera.position.copy(center).addScaledVector(angle, Math.max(327, 382 / camera.aspect))
  camera.lookAt(center)
  controls.update()
  apply()
  host.dataset.ready = 'true'
})
observer.observe(host)
addEventListener(
  'pagehide',
  () => {
    observer.disconnect()
    controls.dispose()
    disposeModel(root)
    scene.environment?.dispose()
    renderer.dispose()
  },
  { once: true },
)
