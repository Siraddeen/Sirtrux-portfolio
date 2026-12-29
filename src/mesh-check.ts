import { Mesh } from 'three'
import { disposeModel, makeFixture } from './geometry'

// Six-hole catalogue fixture only. Sample vertices at the drawing's nominal axes.
// This deliberately measures the display mesh, not fitted analytic surfaces.
export function sampleFlange() {
  const { root } = makeFixture('flange')
  try {
    const body = root.getObjectByName('Flange body')
    if (!(body instanceof Mesh)) throw Error('Missing flange body')
    const pos = body.geometry.getAttribute('position')
    const axes = Array.from({ length: 6 }, (_, i) => ({
      x: 55 * Math.cos((i * Math.PI) / 3),
      y: 55 * Math.sin((i * Math.PI) / 3),
      nearest: Infinity,
    }))
    let outside = 0,
      bore = Infinity
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i)
      const diameter = 2 * Math.hypot(x, y)
      outside = Math.max(outside, diameter)
      bore = Math.min(bore, diameter)
      for (const axis of axes)
        axis.nearest = Math.min(axis.nearest, 2 * Math.hypot(x - axis.x, y - axis.y))
    }
    const row = (feature: string, target: number, sample: number) => [
      feature,
      target.toFixed(2),
      sample.toFixed(2),
      (sample - target).toFixed(2).replace(/^-0\.00$/, '0.00'),
    ]
    return [
      row('Outside', 144, outside),
      row('Bore', 48, bore),
      row('Smallest bolt opening', 12, Math.min(...axes.map((a) => a.nearest))),
    ]
  } finally {
    disposeModel(root)
  }
}
