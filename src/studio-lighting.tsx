import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export default function StudioLighting() {
  const { gl, scene, invalidate } = useThree()
  useEffect(() => {
    const room = new RoomEnvironment()
    const generator = new PMREMGenerator(gl)
    const target = generator.fromScene(room, 0.035)
    const previous = scene.environment
    const intensity = scene.environmentIntensity
    scene.environment = target.texture
    scene.environmentIntensity = 0.95
    room.dispose()
    generator.dispose()
    invalidate()
    return () => {
      scene.environment = previous
      scene.environmentIntensity = intensity
      target.dispose()
    }
  }, [gl, scene, invalidate])
  return null
}
