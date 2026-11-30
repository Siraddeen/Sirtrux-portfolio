import { z } from 'zod'
export const assetFields = ['image', 'model', 'pdf'] as const
export type AssetField = (typeof assetFields)[number]
export const assetPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|png|jpg|jpeg|pdf|glb|gltf)$/
export const assetsSchema = z.partialRecord(z.enum(assetFields), z.string().regex(assetPattern))
export const assetSuffixes = {
  image: ['webp', 'png', 'jpg', 'jpeg'],
  model: ['glb', 'gltf'],
  pdf: ['pdf'],
} as const
export const assetMime: Record<string, string> = {
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  pdf: 'application/pdf',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
}
export const isAssetKind = (field: AssetField, path: string) =>
  (assetSuffixes[field] as readonly string[]).includes(path.split('.').at(-1) ?? '')
