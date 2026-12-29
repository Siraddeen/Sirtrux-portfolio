import { test, expect } from 'vitest'
import { checkSource, checkSize, MiB } from '../sirtrux-studio/src/prepare'
test('source caps apply before reading and neutral readers stay development only', () => {
  const file = (name: string, size: number) => ({ name, size }) as File
  for (const suffix of ['dwg', 'catpart', 'catproduct', 'catdrawing', 'dxf', 'zip', 'exe'])
    expect(() => checkSource(file('a.' + suffix, 30), true)).toThrow()
  for (const suffix of ['step', 'igs', 'stp', 'iges', 'brep']) {
    expect(() => checkSource(file('a.' + suffix, 300), false)).toThrow()
    expect(checkSource(file('a.' + suffix, 20 * MiB), true)).toBe(suffix)
  }
  expect(() => checkSource(file('x.STL', 20 * MiB + 1), true)).toThrow()
  expect(() => checkSource(file('x.obj', 8 * MiB + 1), true)).toThrow()
  expect(() => checkSource(file('x.obj', 0), true)).toThrow()
})
test('generated GLB cap is stricter than staging', () => {
  expect(() => checkSize(32 * MiB)).not.toThrow()
  expect(() => checkSize(32 * MiB + 1)).toThrow()
  expect(() => checkSize(0)).toThrow()
})
