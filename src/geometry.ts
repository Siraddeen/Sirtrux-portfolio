import * as T from 'three'
import type { fixtures } from '@sirtrux/contracts'
import { knuckleJoint, jointValue, sliderPose, rodLength } from './engineering'

export type Fixture = (typeof fixtures)[number]
const steel = '#aabaca'
const graphite = '#45617b'
const brass = '#cf8b50'
const dark = '#253447'
const axis = Math.PI / 2
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

function part(
  parent: T.Object3D,
  name: string,
  geometry: T.BufferGeometry,
  color: string,
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ color, metalness: 0.56, roughness: 0.34 }),
  )
  mesh.name = name
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
function group(parent: T.Object3D, name: string, x = 0, y = 0, z = 0) {
  const node = new T.Group()
  node.name = name
  node.position.set(x, y, z)
  parent.add(node)
  return node
}
function cylinder(radius: number, depth: number, sides = 64) {
  return new T.CylinderGeometry(radius, radius, depth, sides).rotateX(axis)
}
function longitudinal(radius: number, depth: number, sides = 64) {
  return new T.CylinderGeometry(radius, radius, depth, sides).rotateZ(axis)
}
function plate(outside: number, inside: number, depth: number, bolt = 0, sides = 64) {
  const shape = new T.Shape()
  if (sides === 64) {
    shape.absarc(0, 0, outside, 0, Math.PI * 2, false)
  } else {
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides
      const p = [outside * Math.cos(angle), outside * Math.sin(angle)] as const
      if (i === 0) shape.moveTo(...p)
      else shape.lineTo(...p)
    }
    shape.closePath()
  }
  const hole = (x: number, y: number, r: number) => {
    const path = new T.Path()
    path.absarc(x, y, r, 0, Math.PI * 2, true)
    shape.holes.push(path)
  }
  if (inside) hole(0, 0, inside)
  if (bolt)
    for (let i = 0; i < 6; i++)
      hole(bolt * Math.cos((i * Math.PI) / 3), bolt * Math.sin((i * Math.PI) / 3), 6)
  return new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.65,
    bevelThickness: 0.55,
    bevelSegments: 2,
    curveSegments: 32,
  }).translate(0, 0, -depth / 2)
}
function flange(root: T.Group) {
  part(root, 'Flange body', plate(71.35, 24.65, 13, 55), steel)
  part(root, 'Raised hub', plate(36, 24.65, 16), graphite, 0, 0, 14.5)
}
function fastener(root: T.Group) {
  const bolt = group(root, 'Bolt', 0, 0, -18)
  part(bolt, 'Hex head', plate(24, 0, 12, 0, 6), steel, 0, 0, -30)
  part(bolt, 'Shank', cylinder(11, 62), steel, 0, 0, 6)
  const points = Array.from({ length: 460 }, (_, i) => {
    const angle = (i / 459) * Math.PI * 20
    return v(11 * Math.cos(angle), 11 * Math.sin(angle), 4 + (i / 459) * 38)
  })
  part(
    bolt,
    'Thread illustration',
    new T.TubeGeometry(new T.CatmullRomCurve3(points), 320, 0.8, 5, false),
    dark,
  )
  const washer = part(root, 'Washer', plate(21, 12, 4), graphite, 0, 0, 14)
  washer.userData.explode = [0, 0, 24]
  const nut = part(root, 'Hex nut', plate(23, 12, 14, 0, 6), brass, 0, 0, 27)
  nut.userData.explode = [0, 0, 52]
  bolt.userData.explode = [0, 0, -38]
}
function roundedLink(length: number, radius: number, hole: number, depth: number) {
  const s = new T.Shape()
  s.moveTo(-length / 2, -radius)
  s.lineTo(length / 2, -radius)
  s.absarc(length / 2, 0, radius, -Math.PI / 2, Math.PI / 2, false)
  s.lineTo(-length / 2, radius)
  s.absarc(-length / 2, 0, radius, Math.PI / 2, Math.PI * 1.5, false)
  for (const x of [-length / 2, length / 2]) {
    const p = new T.Path()
    p.absarc(x, 0, hole, 0, 2 * Math.PI, true)
    s.holes.push(p)
  }
  return new T.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.6,
    bevelSize: 0.6,
    bevelSegments: 2,
    curveSegments: 24,
  }).translate(0, 0, -depth / 2)
}
function slider(root: T.Group) {
  const crank = group(root, 'Crankshaft')
  part(crank, 'Crank disc', cylinder(42, 14), brass, 0, 0, -13)
  part(crank, 'Crankpin', cylinder(8, 29), steel, 34, 0, -2)
  part(crank, 'Main shaft', cylinder(14, 23), steel, 0, 0, -28)
  part(crank, 'Counterweight', plate(17, 0, 5), dark, -20, 0, -4)
  const rod = part(root, 'Connecting rod', roundedLink(rodLength, 12, 8.5, 9), steel, 0, 0, 3)
  const piston = group(root, 'Piston')
  part(piston, 'Piston body', longitudinal(24, 34), steel, 14)
  part(piston, 'Wrist pin', cylinder(8, 45), graphite, 0, 0, 3)
  for (const x of [19, 24, 29])
    part(piston, 'Piston ring', plate(24.4, 22.5, 1.25).rotateY(Math.PI / 2), dark, x)

  return (angle: number) => {
    const pose = sliderPose(angle)
    crank.rotation.z = angle
    rod.position.set((pose.x + pose.piston) / 2, pose.y / 2, 3)
    rod.rotation.z = Math.atan2(-pose.y, pose.piston - pose.x)
    piston.position.x = pose.piston
  }
}
function knuckle(root: T.Group) {
  const fork = group(root, 'Fork')
  part(fork, 'Fork shank', longitudinal(12, 49), graphite, -49)
  for (const z of [-13, 13]) part(fork, 'Fork lug', plate(24, 8.8, 9), graphite, 0, 0, z)
  const eye = group(root, 'Eye link')
  part(eye, 'Eye', plate(23, 8.8, 11), steel)
  part(eye, 'Eye shank', longitudinal(12, 66), steel, 48)
  part(root, 'Pivot pin', cylinder(8.5, 45), brass)
  part(root, 'Pin collar', plate(13, 0, 4), brass, 0, 0, 24)
  return (degrees: number) => {
    eye.rotation.z = T.MathUtils.degToRad(jointValue(knuckleJoint, degrees))
  }
}
export function makeFixture(id: Fixture) {
  const root = new T.Group()
  root.name = 'Master assembly'
  let pose: ((value: number, secondary: number) => void) | undefined
  switch (id) {
    case 'flange':
      flange(root)
      break
    case 'fastener':
      fastener(root)
      break
    case 'slider-crank': {
      const setPose = slider(root)
      pose = (value) => setPose(T.MathUtils.degToRad(value))
      pose(42, 0)
      break
    }
    case 'knuckle':
      pose = knuckle(root)
      pose(22, 0)
      break
    case 'shaft': {
      for (const [x, r, depth] of [
        [-49, 10, 29],
        [-27, 16, 16],
        [0, 23, 38],
        [28, 17, 18],
        [52, 12, 30],
      ]) {
        part(root, 'Shaft shoulder', longitudinal(r, depth), x === 0 ? graphite : steel, x)
      }
      break
    }
    case 'housing':
      part(root, 'Mounting foot', new T.BoxGeometry(128, 13, 58), graphite, 0, -38, 0)
      part(root, 'Bearing support', plate(39, 22, 41), steel)
      break
    case 'bracket':
      part(root, 'Base plate', new T.BoxGeometry(94, 10, 66), graphite, 0, -25, 0)
      part(root, 'Upright plate', plate(32, 12, 10), steel, 0, 0, -20)
      break
    case 'hierarchy': {
      const crank = slider(group(root, 'Reciprocating module', -105, 39))
      const link = knuckle(group(root, 'Articulation module', 26, -46))
      fastener(group(root, 'Platform fasteners', -88, -58))
      fastener(group(root, 'Duplicate fastener set', 105, 48))
      pose = (value, secondary) => {
        crank(T.MathUtils.degToRad(value))
        link(secondary)
      }
      pose(42, 18)
      break
    }
  }
  root.updateMatrixWorld(true)
  return { root, pose }
}
export function disposeModel(root: T.Object3D) {
  const geometries = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material>()
  const textures = new Set<T.Texture>()
  const skeletons = new Set<T.Skeleton>()
  root.traverse((node) => {
    if (node instanceof T.SkinnedMesh) skeletons.add(node.skeleton)
    if (!(node instanceof T.Mesh)) return
    geometries.add(node.geometry)
    for (const material of [node.material].flat() as T.Material[]) {
      materials.add(material)
      for (const value of Object.values(material)) if (value instanceof T.Texture) textures.add(value)
    }
  })
  geometries.forEach((item) => item.dispose())
  materials.forEach((item) => item.dispose())
  textures.forEach((item) => {
    if (typeof ImageBitmap !== 'undefined' && item.image instanceof ImageBitmap) item.image.close()
    item.dispose()
  })
  skeletons.forEach((item) => item.dispose())
}
