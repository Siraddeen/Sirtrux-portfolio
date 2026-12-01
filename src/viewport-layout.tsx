import { useFrame } from '@react-three/fiber'
import { OrthographicCamera, Vector3, type Box3 } from 'three'
import { useMemo } from 'react'

export type ViewportLayout = 1 | 2 | 4
export const labels = { 1: [], 2: ['Front'], 4: ['Front', 'Top', 'Right'] } as const
const directions = [new Vector3(0, 0, 1), new Vector3(0, 1, 0.0001), new Vector3(1, 0, 0)]
export function ViewportLayoutRenderer({ layout, bounds }: { layout: 2 | 4; bounds: Box3 }) {
  const cameras = useMemo(() => directions.map(() => new OrthographicCamera()), [])
  const center = useMemo(() => bounds.getCenter(new Vector3()), [bounds])
  const radius = useMemo(() => Math.max(1, bounds.getSize(new Vector3()).length() / 2), [bounds])
  useFrame(({ gl, scene, camera, size }) => {
    const w = size.width / 2
    const h = size.height / (layout === 4 ? 2 : 1)
    gl.setScissorTest(true)
    try {
      for (let index = 0; index < layout; index++) {
        const x = (index % 2) * w
        const y = index < 2 ? size.height - h : 0
        gl.setViewport(x, y, w, h)
        gl.setScissor(x, y, w, h)
        if (index === 0) {
          gl.render(scene, camera)
          continue
        }
        const secondary = cameras[index - 1]
        const halfHeight = radius * 1.12 * Math.max(1, h / w)
        secondary.left = (-halfHeight * w) / h
        secondary.right = (halfHeight * w) / h
        secondary.top = halfHeight
        secondary.bottom = -halfHeight
        secondary.near = 0.01
        secondary.far = radius * 12
        secondary.position.copy(center).addScaledVector(directions[index - 1], radius * 4)
        secondary.lookAt(center)
        secondary.updateProjectionMatrix()
        gl.render(scene, secondary)
      }
    } finally {
      gl.setViewport(0, 0, size.width, size.height)
      gl.setScissorTest(false)
    }
  }, 1)
  return null
}
