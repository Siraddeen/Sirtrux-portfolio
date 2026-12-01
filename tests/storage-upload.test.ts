import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { prepareUpload } from '../sirtrux-studio/src/upload'

const glb = () => Uint8Array.from(readFileSync('public/models/triangle.glb'))

test('valid GLB is normalized independently of its File MIME', async () => {
  for (const type of ['', 'application/octet-stream', 'model/gltf-binary']) {
    const bytes = glb()
    const prepared = await prepareUpload('model', new File([bytes], 'fixture.GLB', { type }))
    expect(prepared.contentType).toBe('model/gltf-binary')
    expect(new Uint8Array(prepared.bytes)).toEqual(bytes)
  }
})

test('invalid version, truncated BIN, or mismatched embedded size is rejected', async () => {
  const version = glb()
  const truncated = glb().slice(0, -4)
  const malformed = glb()
  new DataView(version.buffer).setUint32(4, 1, true)
  // Rewrite total size so the second case reaches the chunk boundary check.
  new DataView(truncated.buffer).setUint32(8, truncated.length, true)
  const view = new DataView(malformed.buffer)
  const binaryOffset = 20 + view.getUint32(12, true)
  view.setUint32(binaryOffset, view.getUint32(binaryOffset, true) - 4, true)
  for (const bytes of [version, truncated, malformed, new Uint8Array(24)])
    await expect(prepareUpload('model', new File([bytes], 'invalid.glb'))).rejects.toThrow(
      'Invalid GLB file',
    )
})

test('external glTF dependencies and mismatched PDF or image files are blocked', async () => {
  await expect(
    prepareUpload(
      'model',
      new File(
        ['{"asset":{"version":"2.0"},"buffers":[{"uri":"external.bin","byteLength":4}]}'],
        'external.gltf',
      ),
    ),
  ).rejects.toThrow('External model dependencies are blocked')
  const pdf = Uint8Array.from(readFileSync('public/drawings/flange.pdf'))
  await expect(prepareUpload('pdf', new File([pdf], 'drawing.pdf'))).resolves.toMatchObject({
    contentType: 'application/pdf',
  })
  await expect(prepareUpload('pdf', new File(['%PDF-1.7'], 'truncated.pdf'))).rejects.toThrow(
    'Invalid PDF file',
  )
  await expect(prepareUpload('image', new File([pdf], 'renamed.png'))).rejects.toThrow(
    'Image contents do not match',
  )
  await expect(prepareUpload('model', new File([pdf], 'drawing.pdf'))).rejects.toThrow(
    'Unsupported file format',
  )
})
