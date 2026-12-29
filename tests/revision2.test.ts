import { test, expect } from 'vitest'
import { sampleFlange } from '../src/mesh-check'
import { readReview, reviewHash, deltaRows } from '../src/variant'
import { standard } from '../src/flange'
test('comparison includes only numeric dimensions and signed changes', () => {
  const b = { diameter: 140, holes: 12, thickness: 30 }
  expect(readReview(reviewHash(standard, b))).toEqual({ base: standard, current: b, open: true })
  expect(deltaRows(standard, b).map((row) => row[3])).toEqual(['-20 mm', '+12 mm', '+4', '-20 mm'])
})
test('untrusted or out-of-range demo settings fall back as a pair', () => {
  for (const fragment of [
    '#flange=160-18-8_141-22-8',
    '#flange=160-18-6_190-02-4',
    '#flange=999-18-8_160-18-8',
    '#flange=160-18-8_190-18-13',
    '#flange=160-18-8_160-18-8&note=private',
  ])
    expect(readReview(fragment).open).toBe(false)
})
test('six-hole mesh check identifies the bevel difference', () => {
  expect(sampleFlange()).toEqual([
    ['Outside', '144.00', '144.00', '0.00'],
    ['Bore', '48.00', '48.00', '0.00'],
    ['Smallest bolt opening', '12.00', '10.70', '-1.30'],
  ])
})
