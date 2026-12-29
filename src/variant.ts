import { type Dimensions, standard } from './flange'
export const controls = [
  ['diameter', 'Diameter', 140, 190, 2],
  ['thickness', 'Plate depth', 10, 30, 1],
  ['holes', 'Bolt holes', 4, 12, 2],
] as const
const pack = (d: Dimensions) => controls.map(([key]) => d[key]).join('-')
export const reviewHash = (base: Dimensions, current: Dimensions) =>
  '#flange=' + pack(base) + '_' + pack(current)
export function readReview(hash: string) {
  const fallback = { base: standard, current: standard, open: false }
  if (!/^#flange=\d{3}-\d{2}-\d{1,2}_\d{3}-\d{2}-\d{1,2}$/.test(hash)) return fallback
  const pair = hash
    .slice(8)
    .split('_')
    .map((part) => {
      const [diameter, thickness, holes] = part.split('-').map(Number)
      return { diameter, thickness, holes }
    })
  if (
    !pair.every((d) =>
      controls.every(
        ([key, , min, max, step]) => d[key] >= min && d[key] <= max && (d[key] - min) % step === 0,
      ),
    )
  )
    return fallback
  return { base: pair[0], current: pair[1], open: true }
}
export function deltaRows(a: Dimensions, b: Dimensions) {
  return [
    ...controls.map(([key, label]) => [label, a[key], b[key], key === 'holes' ? '' : ' mm'] as const),
    ['Pitch circle', a.diameter - 32, b.diameter - 32, ' mm'] as const,
  ].map(([label, x, y, unit]) => [label, x + unit, y + unit, (y > x ? '+' : '') + (y - x) + unit])
}
