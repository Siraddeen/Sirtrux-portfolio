import { Quaternion, Vector3, type Group, type Object3D } from 'three'
import { jointAtAngle, type Motion } from '@sirtrux/contracts'

export function importedPose(root: Group, motion: Motion) {
  const nodes = new Map<number, Object3D>()
  root.traverse((node) => {
    if (typeof node.userData.gltfNode === 'number') nodes.set(node.userData.gltfNode, node)
  })
  const transforms = motion.joints.map((joint) => {
    const node = nodes.get(joint.node)
    if (!node || (joint.parent !== undefined && node.parent?.userData.gltfNode !== joint.parent)) {
      throw new Error('Model node or parent does not match joint ' + joint.node + '.')
    }
    return {
      node,
      joint,
      position: node.position.clone(),
      rotation: node.quaternion.clone(),
      axis: new Vector3(...joint.axis).normalize(),
      pivot: new Vector3(...joint.pivot),
      delta: new Quaternion(),
    }
  })
  return (angle: number) => {
    for (const { node, joint, position, rotation, axis, pivot, delta } of transforms) {
      node.position.copy(position)
      node.quaternion.copy(rotation)
      const offset = jointAtAngle(joint, angle)
      if (joint.type === 'prismatic') node.position.addScaledVector(axis, offset)
      if (joint.type === 'revolute') {
        delta.setFromAxisAngle(axis, (offset * Math.PI) / 180)
        node.position.sub(pivot).applyQuaternion(delta).add(pivot)
        node.quaternion.premultiply(delta)
      }
    }
  }
}
