import { LoadingManager, type AnimationClip, type Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { disposeModel } from './geometry'

import { maxModelBytes, validateModel } from '@sirtrux/contracts/model'
export { maxModelBytes, validateModel } from '@sirtrux/contracts/model'
export async function parseModel(
  bytes: ArrayBuffer,
  name: string,
): Promise<{ root: Group; clips: AnimationClip[] }> {
  validateModel(bytes, name)
  const manager = new LoadingManager()
  manager.setURLModifier((url) => {
    if (/^(?:blob:|data:)/.test(url)) return url
    throw new Error('External model dependencies are blocked.')
  })
  const result = await new GLTFLoader(manager).parseAsync(bytes, '')
  result.scene.name ||= 'Imported assembly'
  // GLTFLoader creates this scene container above all animated glTF nodes.
  result.scene.scale.multiplyScalar(1000)
  let meshes = 0
  result.scene.traverse((node) => {
    if ('isMesh' in node) meshes++
    const index = result.parser.associations.get(node)?.nodes
    if (index !== undefined) node.userData.gltfNode = index
  })
  if (!meshes) {
    disposeModel(result.scene)
    throw new Error('The file contains no visible mesh geometry.')
  }
  result.animations.forEach((clip, index) => {
    if (!result.parser.json.animations?.[index]?.name) clip.name = ''
  })
  return { root: result.scene, clips: result.animations }
}
export async function fetchModel(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal, credentials: 'omit' })
  if (!response.ok || !response.body) throw new Error('The approved model could not be downloaded.')
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      length += value.length
      if (length > maxModelBytes) throw new Error('Model exceeds the 40 MB limit.')
      chunks.push(value)
    }
  } finally {
    await reader.cancel().catch(() => undefined)
  }
  const bytes = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return parseModel(bytes.buffer, new URL(url, location.href).pathname)
}
