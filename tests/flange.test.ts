import { expect, test } from 'vitest'
import { layout, standard } from '../src/flange'
test('pitch and clearances hold across the entire flange range', () => {
  for (let diameter = 140; diameter <= 190; diameter += 2) {
    for (let holes = 4; holes <= 12; holes += 2) {
      const { bolts, pitch, radius } = layout({ ...standard, diameter, holes })
      expect(bolts).toHaveLength(holes)
      expect(pitch - 6).toBeGreaterThan(42)
      expect(pitch + 6).toBeLessThan(radius)
      bolts.forEach(({ x, y }, i) => {
        const next = bolts[(i + 1) % holes]
        expect(Math.hypot(x, y)).toBeCloseTo(pitch)
        expect(Math.hypot(x - next.x, y - next.y)).toBeGreaterThan(12)
      })
    }
  }
})
