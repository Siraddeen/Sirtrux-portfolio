import {
  Box3,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from 'three'
import { STLLoader } from 'three/addons/loaders/STLLoader.js'
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import {
  checkSize,
  checkSource,
  profiles,
  triangleLimit,
  units,
  type Job,
  type Prepared,
} from './prepare'
import { prepareUpload } from './upload'

async function read(job: Job, ext: string) {
  const bytes = await job.file.arrayBuffer()
  if (ext === 'stl') {
    const faces = bytes.byteLength >= 84 ? new DataView(bytes).getUint32(80, true) : 0
    if (84 + faces * 50 === bytes.byteLength) {
      if (faces > triangleLimit) throw Error('Too many STL faces.')
    } else {
      const ascii = new TextDecoder().decode(bytes)
      if (!/^\s*solid\b/i.test(ascii) || !/^\s*endsolid\b/im.test(ascii) || ascii.includes('\0'))
        throw Error('Invalid STL container.')
    }
    return [new STLLoader().parse(bytes)]
  }
  if (ext === 'obj') {
    const text = new TextDecoder().decode(bytes)
    if (!/^\s*f\s+/m.test(text) || /^\s*(?:l|p|curv|surf)\s+/m.test(text))
      throw Error('Select an OBJ with polygon faces only.')
    const parts: BufferGeometry[] = []
    // No material loader, external textures or referenced files.
    new OBJLoader().parse(text).traverse((node) => {
      if (node instanceof Mesh) parts.push(node.geometry)
    })
    return parts
  }
  if (import.meta.env.DEV) {
    const { tessellate } = await import('./neutral')
    return tessellate(bytes, ext, profiles[job.profile])
  }
  throw Error('Use the offline STEP package workflow.')
}

// Retain positions and triangle winding only. No source labels, paths, textures or metadata.
function compact(input: BufferGeometry, scale: number, zUp: boolean) {
  const pos = input.getAttribute('position')
  const n = input.index?.count ?? pos?.count
  if (!pos || !n || n % 3 || n > triangleLimit * 3) throw Error('Invalid or excessive triangle count.')
  const unique = new Map<string, number>(),
    coords: number[] = [],
    indices: number[] = []
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3()
  for (let i = 0; i < n; i++) {
    const vertex = input.index ? input.index.getX(i) : i
    const point = i % 3 === 0 ? a : i % 3 === 1 ? b : c
    point.fromBufferAttribute(pos, vertex)
    const x = Math.fround(point.x * scale),
      y = Math.fround((zUp ? point.z : point.y) * scale),
      z = Math.fround((zUp ? -point.y : point.z) * scale)
    if (!Number.isFinite(x + y + z)) throw Error('Non-finite vertex. Check the source.')
    point.set(x, y, z)
    if (i % 3 === 2 && b.sub(a).cross(c.sub(a)).lengthSq() === 0)
      throw Error('Degenerate triangle. Repair the source mesh.')
    const key = x + ',' + y + ',' + z
    let index = unique.get(key)
    if (index === undefined) {
      index = unique.size
      unique.set(key, index)
      coords.push(x, y, z)
    }
    indices.push(index)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(coords, 3))
  geometry.setIndex(indices)
  return geometry
}
function inspect(group: Group) {
  const size = new Box3().setFromObject(group, true).getSize(new Vector3()).toArray()
  if (!size.every(Number.isFinite) || Math.max(...size) <= 0) throw Error('Invalid or empty bounds.')
  let triangles = 0
  group.traverse((node) => {
    if (node instanceof Mesh)
      triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3
  })
  if (!triangles || !Number.isInteger(triangles) || triangles > triangleLimit)
    throw Error('No valid geometry or more than 400,000 triangles.')
  return { triangles, bounds: size }
}
async function convert(job: Job): Promise<Prepared> {
  const ext = checkSource(job.file, import.meta.env.DEV)
  const parts = await read(job, ext)
  if (!parts.length || parts.length > 2000) throw Error('Select between 1 and 2,000 mesh groups.')
  const scale = ['stl', 'obj', 'brep'].includes(ext) ? units[job.unit] : 0.001
  const scene = new Group()
  const material = new MeshStandardMaterial({ color: 0xadc0d0, metalness: 0.16, roughness: 0.52 })
  let total = 0
  for (const part of parts) {
    total += part.index?.count ?? part.attributes.position.count
    if (total > triangleLimit * 3) throw Error('Over 400,000 triangles. Use a coarser export.')
    scene.add(new Mesh(compact(part, scale, job.zUp), material))
  }
  const before = inspect(scene)
  const binary = await new GLTFExporter().parseAsync(scene, { binary: true })
  if (!(binary instanceof ArrayBuffer)) throw Error('Binary export failed.')
  checkSize(binary.byteLength)
  const file = new File([binary], 'display-model.glb', { type: 'model/gltf-binary' })
  await prepareUpload('model', file)
  const after = inspect((await new GLTFLoader().parseAsync(binary, '')).scene)
  if (before.triangles !== after.triangles || before.bounds.some((v, i) => v !== after.bounds[i]))
    throw Error('GLB geometry changed on reopening.')
  return { file, ...after }
}
self.onmessage = async (event: MessageEvent<Job>) => {
  try {
    self.postMessage(await convert(event.data))
  } catch (e) {
    self.postMessage({
      error:
        e instanceof Error && e.message.length < 160
          ? e.message
          : 'Conversion failed. Check the source and export settings.',
    })
  }
}
