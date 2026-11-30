import { mkdirSync, writeFileSync } from 'node:fs'

mkdirSync('public/models', { recursive: true })
const vertices = Buffer.alloc(36)
const coordinates = [-0.05, -0.05, 0, 0.05, -0.05, 0, 0, 0.05, 0]
coordinates.forEach((value, index) => vertices.writeFloatLE(value, index * 4))
const gltf = {
  asset: { version: '2.0', generator: 'SIRTRUX procedural fixture' },
  buffers: [{ byteLength: 36 }],
  bufferViews: [{ buffer: 0, byteLength: 36, target: 34962 }],
  accessors: [
    {
      bufferView: 0,
      componentType: 5126,
      count: 3,
      type: 'VEC3',
      min: [-0.05, -0.05, 0],
      max: [0.05, 0.05, 0],
    },
  ],
  meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
  nodes: [{ name: 'Triangle', mesh: 0 }],
  scenes: [{ nodes: [0] }],
  scene: 0,
}
const jsonText = JSON.stringify(gltf)
const json = Buffer.from(jsonText.padEnd(Math.ceil(jsonText.length / 4) * 4))
const header = Buffer.alloc(20)
const binary = Buffer.alloc(8)
header.writeUInt32LE(0x46546c67, 0)
header.writeUInt32LE(2, 4)
header.writeUInt32LE(28 + json.length + vertices.length, 8)
header.writeUInt32LE(json.length, 12)
header.writeUInt32LE(0x4e4f534a, 16)
binary.writeUInt32LE(vertices.length, 0)
binary.writeUInt32LE(0x004e4942, 4)
writeFileSync('public/models/triangle.glb', Buffer.concat([header, json, binary, vertices]))

mkdirSync('public/drawings', { recursive: true })
const circle = (x, y, r) =>
  Array.from({ length: 49 }, (_, index) => {
    const angle = (index * Math.PI) / 24
    return (
      (x + Math.cos(angle) * r).toFixed(2) +
      ' ' +
      (y + Math.sin(angle) * r).toFixed(2) +
      (index ? ' l' : ' m')
    )
  }).join('\n') + '\nS\n'
const art =
  '0.12 0.21 0.31 RG 1 w\n' +
  [72, 36, 24].map((r) => circle(182, 155, r)).join('') +
  Array.from({ length: 6 }, (_, i) =>
    circle(182 + 55 * Math.cos((i * Math.PI) / 3), 155 + 55 * Math.sin((i * Math.PI) / 3), 6),
  ).join('') +
  'BT /F1 15 Tf 40 255 Td (SIRTRUX - Procedural flange front view) Tj 0 -212 Td (Development drawing. Units: mm.) Tj ET\n' +
  'BT /F1 11 Tf 274 168 Td (Outside diameter: 144) Tj 0 -18 Td (Bore diameter: 48) Tj 0 -18 Td (Bolt circle: 110) Tj 0 -18 Td (Six holes, diameter 12) Tj ET'
const page2 =
  'BT /F1 14 Tf 40 255 Td (SIRTRUX - Fixture inspection notes) Tj 0 -28 Td (Use the model workspace to inspect the bore and bolt pattern.) Tj 0 -28 Td (Mesh measurements are approximate.) Tj ET'
const stream = (value) =>
  '<< /Length ' + Buffer.byteLength(value) + ' >>\nstream\n' + value + '\nendstream'
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 460 300] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  stream(art),
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 460 300] /Resources << /Font << /F1 4 0 R >> >> /Contents 7 0 R >>',
  stream(page2),
]
let pdf = '%PDF-1.4\n'
const offsets = [0]
objects.forEach((value, i) => {
  offsets.push(Buffer.byteLength(pdf))
  pdf += i + 1 + ' 0 obj\n' + value + '\nendobj\n'
})
const start = Buffer.byteLength(pdf)
pdf +=
  'xref\n0 ' +
  offsets.length +
  '\n0000000000 65535 f \n' +
  offsets
    .slice(1)
    .map((value) => String(value).padStart(10, '0') + ' 00000 n \n')
    .join('') +
  'trailer\n<< /Size ' +
  offsets.length +
  ' /Root 1 0 R >>\nstartxref\n' +
  start +
  '\n%%EOF\n'
writeFileSync('public/drawings/flange.pdf', pdf)
