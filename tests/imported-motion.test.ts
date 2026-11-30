import { describe, expect, it } from 'vitest'
import { Group } from 'three'
import { motionSchema } from '@sirtrux/contracts'
import { importedPose } from '../src/imported-motion'

describe('imported model motion', () => {
  it('applies parent-space rotations and translations without pose drift', () => {
    const root = new Group(),
      link = new Group(),
      slide = new Group()
    link.userData.gltfNode = 0
    slide.userData.gltfNode = 1
    link.position.x = 1
    root.add(link)
    link.add(slide)
    const motion = motionSchema.parse({
      version: 1,
      space: 'parent',
      joints: [
        { node: 0, type: 'revolute', axis: [0, 0, 1], min: -90, max: 90, amplitude: 120 },
        {
          node: 1,
          parent: 0,
          type: 'prismatic',
          axis: [1, 0, 0],
          min: -0.05,
          max: 0.05,
          amplitude: 0.1,
        },
      ],
    })
    const pose = importedPose(root, motion)
    for (let i = 0; i < 5; i++) {
      pose(90)
      expect(link.position.y).toBeCloseTo(1)
      expect(slide.position.x).toBeCloseTo(0.05)
      pose(0)
      expect(link.position.toArray()).toEqual([1, 0, 0])
      expect(slide.position.toArray()).toEqual([0, 0, 0])
    }
  })
  it('rejects references that do not match the GLB node hierarchy', () => {
    const motion = motionSchema.parse({
      version: 1,
      space: 'parent',
      joints: [{ node: 4, type: 'fixed', axis: [1, 0, 0], min: 0, max: 0 }],
    })
    expect(() => importedPose(new Group(), motion)).toThrow('joint 4')
  })
})
