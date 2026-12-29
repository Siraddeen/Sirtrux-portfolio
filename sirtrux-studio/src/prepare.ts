export const MiB = 1024 * 1024
export const outputLimit = 32 * MiB
export const triangleLimit = 400000
export const neutral = ['step', 'stp', 'iges', 'igs', 'brep']
export const units = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254 }
export const profiles = { Preview: 0.5, Balanced: 0.15, Fine: 0.04 }
export type Job = { file: File; unit: keyof typeof units; profile: keyof typeof profiles; zUp: boolean }
export type Prepared = { file: File; triangles: number; bounds: number[] }
export function checkSource(file: File, allowNeutral: boolean) {
  const ext = file.name.toLowerCase().split('.').pop()!
  if (!file.name.includes('.') || !['obj', 'stl', ...(allowNeutral ? neutral : [])].includes(ext))
    throw Error('Unsupported source. See the format guide for export options.')
  const limit = ext === 'obj' ? 8 : 20
  if (!file.size || file.size > limit * MiB)
    throw Error('Select a non-empty source up to ' + limit + ' MiB.')
  return ext
}
export function checkSize(bytes: number) {
  if (!bytes || bytes > outputLimit)
    throw Error('Generated model must be non-empty and at most 32 MiB. Try a coarser export.')
}
