import { readFileSync } from 'node:fs'

// Reuse the repository-owned triangle geometry and generate node animation in memory.
export function animatedGlb(clipCount = 2) {
  const input = readFileSync('public/models/triangle.glb')
  const jsonLength = input.readUInt32LE(12)
  const json = JSON.parse(input.subarray(20, 20 + jsonLength).toString())
  const chunks = [input.subarray(28 + jsonLength)]
  const append = (values: number[], type: 'SCALAR' | 'VEC3' | 'VEC4', count: number) => {
    const byteOffset = chunks.reduce((length, chunk) => length + chunk.length, 0)
    const data = Buffer.alloc(values.length * 4)
    values.forEach((value, index) => data.writeFloatLE(value, index * 4))
    chunks.push(data)
    const bufferView = json.bufferViews.push({ buffer: 0, byteOffset, byteLength: data.length }) - 1
    return (
      json.accessors.push({
        bufferView,
        componentType: 5126,
        type,
        count,
        ...(type === 'SCALAR' ? { min: [0], max: [1] } : {}),
      }) - 1
    )
  }
  json.nodes[0].name = 'Moving triangle'
  const clock = append([0, 1], 'SCALAR', 2)
  const translation = append([0, 0, 0, 1, 0, 0], 'VEC3', 2)
  const rotation = append([0, 0, 0, 1, 0, 0, 1, 0], 'VEC4', 2)
  const scale = append([1, 1, 1, 2, 2, 2], 'VEC3', 2)
  const opposite = append([0, 0, 0, -1, 0, 0], 'VEC3', 2)
  const tracks = (name: string | undefined, paths: string[], outputs: number[]) => ({
    ...(name ? { name } : {}),
    channels: paths.map((path, sampler) => ({ sampler, target: { node: 0, path } })),
    samplers: outputs.map((output) => ({ input: clock, output, interpolation: 'LINEAR' })),
  })
  json.animations = [
    tracks('Travel', ['translation', 'rotation', 'scale'], [translation, rotation, scale]),
    tracks(undefined, ['translation'], [opposite]),
  ].slice(0, clipCount)
  const bin = Buffer.concat(chunks)
  json.buffers[0].byteLength = bin.length
  const document = Buffer.from(JSON.stringify(json), 'utf8')
  const padded = Buffer.alloc(Math.ceil(document.length / 4) * 4, 0x20)
  document.copy(padded)
  const header = Buffer.alloc(20)
  header.writeUInt32LE(0x46546c67, 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(header.length + padded.length + 8 + bin.length, 8)
  header.writeUInt32LE(padded.length, 12)
  header.writeUInt32LE(0x4e4f534a, 16)
  const binaryHeader = Buffer.alloc(8)
  binaryHeader.writeUInt32LE(bin.length)
  binaryHeader.writeUInt32LE(0x004e4942, 4)
  return Buffer.concat([header, padded, binaryHeader, bin])
}
