import { describe, expect, it } from 'vitest'
import {
  assetPackageSchema,
  advanceAngle,
  jointSchema,
  jointValue,
  knuckleJoint,
  rodLength,
  sliderPose,
  sliderStroke,
} from '../src/engineering'
import { projectSchema, localProjects } from '../src/data'
import { validateModel } from '../src/import-model'
import { makeFixture, disposeModel } from '../src/geometry'
import { assembly } from '../src/viewer'

describe('slider-crank', () => {
  it('preserves connecting rod length for a full rotation', () => {
    for (let i = 0; i <= 360; i++) {
      const p = sliderPose((i * Math.PI) / 180)
      expect(Math.hypot(p.piston - p.x, p.y)).toBeCloseTo(rodLength, 10)
    }
  })
  it('has a piston stroke of two crank radii', () =>
    expect(sliderPose(0).piston - sliderPose(Math.PI).piston).toBe(sliderStroke))
  it('advances consistently across frame rates', () => {
    for (const fps of [24, 30, 60, 144]) {
      let angle = 17
      for (let i = 0; i < fps; i++) angle = advanceAngle(angle, 35, 1 / fps)
      expect(angle).toBeCloseTo(227, 8)
    }
  })
})
describe('joint metadata', () => {
  it('clamps revolute and prismatic joints and preserves fixed position', () => {
    expect(jointValue(knuckleJoint, 100)).toBe(35)
    expect(jointValue(knuckleJoint, -100)).toBe(-35)
    expect(jointValue({ type: 'prismatic', axis: [1, 0, 0], min: -2, max: 8 }, 9)).toBe(8)
    expect(jointValue({ type: 'fixed', axis: [1, 0, 0], min: 0, max: 0 }, 9)).toBe(0)
  })
  it('rejects zero axes and inverted limits', () => {
    expect(jointSchema.safeParse({ type: 'revolute', axis: [0, 0, 0], min: 0, max: 1 }).success).toBe(
      false,
    )
    expect(jointSchema.safeParse({ type: 'revolute', axis: [1, 0, 0], min: 5, max: 1 }).success).toBe(
      false,
    )
  })
})
describe('asset validation', () => {
  const bytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).buffer as ArrayBuffer
  it('validates local self-contained glTF without external requests', () => {
    expect(() =>
      validateModel(
        bytes({
          asset: { version: '2.0' },
          buffers: [{ uri: 'data:application/octet-stream;base64,AAAA' }],
        }),
        'fixture.gltf',
      ),
    ).not.toThrow()
    expect(() =>
      validateModel(
        bytes({ asset: { version: '2.0' }, images: [{ uri: 'https://example.org/private' }] }),
        'fixture.gltf',
      ),
    ).toThrow(/external/i)
  })
  it('rejects native CAD and malformed GLB', () => {
    expect(() => validateModel(new ArrayBuffer(32), 'part.catpart')).toThrow(/GLB/)
    expect(() => validateModel(new ArrayBuffer(32), 'part.glb')).toThrow(/container/)
  })
  it('rejects cyclic assembly metadata', () => {
    expect(
      assetPackageSchema.safeParse({
        version: 1,
        units: 'm',
        up: 'Y',
        model: 'part.glb',
        nodes: [
          { id: 'a', nodeIndex: 0, parentId: 'b' },
          { id: 'b', nodeIndex: 1, parentId: 'a' },
        ],
      }).success,
    ).toBe(false)
  })
  it('rejects procedural model on an approved record', () => {
    expect(projectSchema.safeParse({ ...localProjects[0], source: 'approved' }).success).toBe(false)
  })
  it('preserves independent instance identities in nested assemblies', () => {
    const { root } = makeFixture('hierarchy')
    try {
      const entries = assembly(root)
      const heads = entries.filter((e) => e.node.name === 'Hex head')
      expect(heads).toHaveLength(2)
      expect(heads[0].id).not.toBe(heads[1].id)
      expect(heads[0].depth).toBe(3)
    } finally {
      disposeModel(root)
    }
  })
})
