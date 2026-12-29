export const standard = { diameter: 160, thickness: 18, holes: 8 }
export type Dimensions = typeof standard
export function layout({ diameter, holes }: Dimensions) {
  const radius = diameter / 2
  const pitch = radius - 16
  const bolts = Array.from({ length: holes }, (_, i) => {
    const a = (2 * Math.PI * i) / holes
    return { x: pitch * Math.cos(a), y: pitch * Math.sin(a) }
  })
  return { radius, pitch, bolts }
}
