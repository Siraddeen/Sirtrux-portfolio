import { readFileSync } from 'node:fs'
import {
  AnimationClip,
  Bone,
  BoxGeometry,
  Group,
  Float32BufferAttribute,
  Uint16BufferAttribute,
  MeshBasicMaterial,
  Skeleton,
  SkinnedMesh,
  Vector3,
  VectorKeyframeTrack,
} from 'three'
import { expect, test } from 'vitest'
import { parseModel } from '../src/import-model'
import { NativeAnimation, clipLabel } from '../src/native-animation'
import { disposeModel } from '../src/geometry'
import { animatedGlb } from './fixtures/animated-glb'

test('loader keeps static models static, preserves native clips, and converts world units', async () => {
  const plain = await parseModel(
    Uint8Array.from(readFileSync('public/models/triangle.glb')).buffer,
    'static.glb',
  )
  expect(plain.clips).toHaveLength(0)
  disposeModel(plain.root)
  for (const count of [1, 2]) {
    const { root, clips } = await parseModel(Uint8Array.from(animatedGlb(count)).buffer, 'native.glb')
    const player = new NativeAnimation(root, clips)
    const part = root.children[0]
    expect(clips).toHaveLength(count)
    expect(clips[0].name).toBe('Travel')
    expect(clipLabel(clips[count - 1], count - 1)).toBe(count === 2 ? 'Clip 2' : 'Travel')
    const zero = { time: 0 }
    player.frame(0, zero, 0, 1, true)
    player.frame(0, zero, 0.25, 2, true)
    expect(part.position.x).toBeCloseTo(0.5)
    expect(part.getWorldPosition(new Vector3()).x).toBeCloseTo(500)
    expect(part.quaternion.z).toBeCloseTo(Math.SQRT1_2)
    expect(part.scale.x).toBeCloseTo(1.5)
    player.frame(0, zero, 0, 1, true)
    expect(part.position.x).toBeCloseTo(0.5)
    expect(player.frame(0, zero, 1, 1, false)).toBe(true)
    expect(part.position.x).toBeCloseTo(1)
    const seek = { time: 0.75 }
    player.frame(0, seek, 0, 1, true)
    player.frame(0, seek, 0.5, 1, true)
    expect(part.position.x).toBeCloseTo(0.25)
    if (count === 2) {
      player.frame(1, { time: 0.5 }, 0, 1, false)
      expect(part.position.x).toBeCloseTo(-0.5)
      expect(part.scale.x).toBeCloseTo(1)
    }
    player.leave()
    expect(part.position.x).toBeCloseTo(0)
    expect(part.quaternion.w).toBeCloseTo(1)
    expect(part.scale.x).toBeCloseTo(1)
    player.dispose()
    disposeModel(root)
  }
})

test('native sampling targets the rendered skeleton and reentry clears explosion offsets', () => {
  const root = new Group()
  const bone = new Bone()
  bone.name = 'Rotor'
  const geometry = new BoxGeometry()
  const vertices = geometry.attributes.position.count
  const weights = new Float32Array(vertices * 4)
  for (let i = 0; i < vertices; i++) weights[i * 4] = 1
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4))
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(new Uint16Array(vertices * 4), 4))
  const mesh = new SkinnedMesh(geometry, new MeshBasicMaterial())
  mesh.add(bone)
  mesh.bind(new Skeleton([bone]))
  root.add(mesh)
  const clip = new AnimationClip('Bone movement', 1, [
    new VectorKeyframeTrack('Rotor.position', [0, 1], [0, 0, 0, 0, 2, 0]),
  ])
  const player = new NativeAnimation(root, [clip])
  player.frame(0, { time: 0.5 }, 0, 1, false)
  expect(mesh.skeleton.bones[0].position.y).toBeCloseTo(1)
  player.leave()
  bone.position.set(33, 20, 0)
  player.frame(0, { time: 0.25 }, 0, 1, false)
  expect(bone.position.toArray()).toEqual([0, 0.5, 0])
  player.dispose()
  expect(bone.position.toArray()).toEqual([0, 0, 0])
  disposeModel(root)
})
