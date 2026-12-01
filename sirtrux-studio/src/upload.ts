import { assetMime, isAssetKind, type AssetField } from '@sirtrux/contracts'
import { maxModelBytes, validateModel } from '@sirtrux/contracts/model'

function validateGlbChunks(bytes: ArrayBuffer) {
  // The shared validator checks the fixed header, first chunk and embedded glTF.
  const view = new DataView(bytes)
  const jsonLength = view.getUint32(12, true)
  if (jsonLength % 4) throw new Error('GLB chunks must be aligned to four bytes.')
  let binaryLength: number | undefined
  let offset = 20 + jsonLength
  const firstOptionalChunk = offset
  while (offset < bytes.byteLength) {
    if (bytes.byteLength - offset < 8) throw new Error('Truncated GLB chunk header.')
    const length = view.getUint32(offset, true)
    const type = view.getUint32(offset + 4, true)
    if (length % 4 || length > bytes.byteLength - offset - 8)
      throw new Error('Invalid GLB chunk length.')
    if (type === 0x4e4f534a || (type === 0x004e4942 && offset !== firstOptionalChunk))
      throw new Error('Unexpected GLB chunk order.')
    if (type === 0x004e4942) binaryLength = length
    offset += 8 + length
  }

  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, jsonLength)))
  const buffer = json.buffers?.[0]
  if (buffer && buffer.uri === undefined) {
    const size = buffer.byteLength
    if (
      !Number.isSafeInteger(size) ||
      size < 1 ||
      binaryLength === undefined ||
      size > binaryLength ||
      binaryLength - size > 3
    )
      throw new Error('GLB binary chunk does not match its buffer declaration.')
  }
}

const matches = (bytes: Uint8Array, signature: number[]) =>
  signature.every((value, index) => bytes[index] === value)

export async function prepareUpload(field: AssetField, file: File) {
  const dot = file.name.lastIndexOf('.')
  const suffix = dot > 0 ? file.name.slice(dot + 1).toLowerCase() : ''
  if (!isAssetKind(field, '.' + suffix)) throw new Error('Unsupported file format for ' + field + '.')
  if (!file.size || file.size > maxModelBytes) throw new Error('Select a non-empty file up to 40 MB.')
  const contentType = assetMime[suffix]
  try {
    const bytes = await file.arrayBuffer()
    if (field === 'model') {
      validateModel(bytes, file.name)
      if (suffix === 'glb') validateGlbChunks(bytes)
    } else if (field === 'pdf') {
      const decoder = new TextDecoder()
      const header = decoder.decode(new Uint8Array(bytes, 0, Math.min(10, bytes.byteLength)))
      const trailer = decoder.decode(bytes.slice(-1024)).replaceAll(String.fromCharCode(0), ' ')
      if (!/^%PDF-[12]\.\d/.test(header) || !trailer.trimEnd().endsWith('%%EOF'))
        throw new Error('Expected a PDF header and end-of-file marker.')
    } else {
      const prefix = new Uint8Array(bytes, 0, Math.min(12, bytes.byteLength))
      const expected =
        suffix === 'png'
          ? matches(prefix, [137, 80, 78, 71, 13, 10, 26, 10])
          : suffix === 'webp'
            ? matches(prefix, [82, 73, 70, 70]) && matches(prefix.subarray(8), [87, 69, 66, 80])
            : matches(prefix, [255, 216, 255])
      if (!expected) throw new Error('Image contents do not match the file extension.')
      const image = await createImageBitmap(new Blob([bytes], { type: contentType }))
      image.close()
    }
    return { bytes, contentType, suffix }
  } catch (error) {
    const detail =
      error instanceof SyntaxError
        ? 'The model contains invalid JSON.'
        : error instanceof Error
          ? error.message
          : 'The file could not be read.'
    throw new Error('Invalid ' + suffix.toUpperCase() + ' file. ' + detail, { cause: error })
  }
}
