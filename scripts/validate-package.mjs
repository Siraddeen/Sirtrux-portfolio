import { readFile, stat } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { assetPackageSchema } from '../src/engineering.ts'

const path = process.argv[2]
if (!path) throw new Error('Usage: node scripts/validate-package.mjs path/to/manifest.json')
const manifest = assetPackageSchema.parse(JSON.parse(await readFile(path, 'utf8')))
const model = join(dirname(resolve(path)), manifest.model)
const info = await stat(model)
if (!info.isFile() || info.size < 1 || info.size > 41943040)
  throw new Error('Model must be a file between 1 byte and 40 MB.')
const data = await readFile(model)
let json
if (manifest.model.toLowerCase().endsWith('.glb')) {
  const length = data.length >= 20 ? data.readUInt32LE(12) : 0
  if (
    !length ||
    data.readUInt32LE(0) !== 0x46546c67 ||
    data.readUInt32LE(4) !== 2 ||
    data.readUInt32LE(8) !== data.length ||
    data.readUInt32LE(16) !== 0x4e4f534a ||
    length > data.length - 20
  )
    throw new Error('Invalid GLB 2.0 container.')
  json = JSON.parse(data.subarray(20, 20 + length).toString('utf8'))
} else json = JSON.parse(data.toString('utf8'))
if (json.asset?.version !== '2.0') throw new Error('Expected glTF 2.0 metadata.')
for (const resource of [...(json.buffers ?? []), ...(json.images ?? [])]) {
  if (
    resource.uri &&
    !/^data:(?:application\/(?:octet-stream|gltf-buffer)|image\/(?:png|jpeg|webp));base64,/i.test(
      resource.uri,
    )
  )
    throw new Error('Bundle all model resources.')
}
for (const item of manifest.nodes) {
  if (!json.nodes?.[item.nodeIndex]) throw new Error('Missing glTF node ' + item.nodeIndex)
  if (item.parentId) {
    const parent = manifest.nodes.find((node) => node.id === item.parentId)
    if (!json.nodes[parent.nodeIndex]?.children?.includes(item.nodeIndex))
      throw new Error('Parent does not match glTF for ' + item.id)
  }
}
console.log('Validated package: ' + model)
