export const maxModelBytes = 40 * 1024 * 1024
function gltfJson(bytes: ArrayBuffer, name: string) {
  if (bytes.byteLength === 0 || bytes.byteLength > maxModelBytes)
    throw new Error('Model must be between 1 byte and 40 MB.')
  if (/\.gltf$/i.test(name)) return new TextDecoder().decode(bytes)
  if (!/\.glb$/i.test(name)) throw new Error('Select a GLB or self-contained glTF file.')
  if (bytes.byteLength < 20) throw new Error('Incomplete GLB header.')
  const view = new DataView(bytes)
  const length = view.getUint32(12, true)
  if (
    view.getUint32(0, true) !== 0x46546c67 ||
    view.getUint32(4, true) !== 2 ||
    view.getUint32(8, true) !== bytes.byteLength ||
    view.getUint32(16, true) !== 0x4e4f534a ||
    length > bytes.byteLength - 20
  )
    throw new Error('Invalid GLB 2.0 container.')
  return new TextDecoder().decode(new Uint8Array(bytes, 20, length))
}
export function validateModel(bytes: ArrayBuffer, name: string) {
  const json = JSON.parse(gltfJson(bytes, name))
  if (json?.asset?.version !== '2.0') throw new Error('Expected a glTF 2.0 asset.')
  for (const items of [json.buffers, json.images]) {
    if (items === undefined) continue
    if (!Array.isArray(items)) throw new Error('Invalid resource list.')
    for (const item of items) {
      if (
        item?.uri !== undefined &&
        (typeof item.uri !== 'string' ||
          !/^data:(?:application\/(?:octet-stream|gltf-buffer)|image\/(?:png|jpeg|webp));base64,/i.test(
            item.uri,
          ))
      ) {
        throw new Error('Use a self-contained export. External model dependencies are blocked.')
      }
    }
  }
}
