import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Path, Shape, type WebGLProgramParametersWithUniforms } from 'three'
import { useMemo, type ReactNode } from 'react'
import StudioLighting from './studio-lighting'
import { layout, type Dimensions } from './flange'

// Modulate the brushed face in object space so turning marks follow the plate.
function machined(shader: WebGLProgramParametersWithUniforms) {
  shader.vertexShader =
    'varying vec3 localPoint;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nlocalPoint=position;',
    )
  shader.fragmentShader =
    'varying vec3 localPoint;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
 float a=atan(localPoint.y,localPoint.x);
 float r=length(localPoint.xy);
 float sweep=pow(abs(cos(a*2.0+0.8)),5.0);
 float brush=sin(r*7.5)*0.04+sin(r*3.8)*0.035;
 diffuseColor.rgb*=mix(0.34,0.32+sweep*0.85+brush,abs(normalize(vNormal).z));
 `,
    )
}
function Ring({
  outer,
  inner,
  z,
  height,
  color,
  bolts,
  bevel = 0.7,
}: {
  outer: number
  inner: number
  z: number
  height: number
  color: string
  bolts?: { x: number; y: number }[]
  bevel?: number
}) {
  const shape = useMemo(() => {
    const s = new Shape()
    s.absarc(0, 0, outer - bevel, 0, 2 * Math.PI, false)
    function cut(x: number, y: number, r: number) {
      const p = new Path()
      p.absarc(x, y, r + bevel, 0, 2 * Math.PI, true)
      s.holes.push(p)
    }
    cut(0, 0, inner)
    bolts?.forEach(({ x, y }) => cut(x, y, 6))
    return s
  }, [outer, inner, bolts, bevel])
  const options = useMemo(
    () => ({
      depth: height - 2 * bevel,
      curveSegments: bolts ? 32 : 64,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
    }),
    [height, bevel, bolts],
  )
  return (
    <mesh position-z={z + bevel}>
      <extrudeGeometry args={[shape, options]} />
      <meshStandardMaterial color={color} roughness={0.29} metalness={0.83} onBeforeCompile={machined} />
    </mesh>
  )
}
function Part({ dims }: { dims: Dimensions }) {
  const { radius, bolts } = useMemo(() => layout(dims), [dims])
  const { width, height } = useThree((s) => s.size)
  const t = dims.thickness
  return (
    <group
      scale={(Math.min(width, height) * 0.00565) / Math.max(1, dims.diameter / 170)}
      rotation={[-0.61, -0.57, 0.31]}
    >
      <Ring outer={radius} inner={24} z={-t / 2} height={t} color="#c5d2e1" bolts={bolts} />
      <Ring outer={42} inner={24} z={t / 2} height={5} color="#687586" />
      <Ring outer={38} inner={24} z={t / 2 + 5} height={14} color="#ced9e5" />
      <Ring outer={32} inner={24} z={t / 2 + 19} height={3} color="#df9152" bevel={0.4} />
    </group>
  )
}
export default function Model({
  dims,
  fallback,
  angle,
}: {
  dims: Dimensions
  fallback: ReactNode
  angle: number[]
}) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1600], near: 1, far: 4000, zoom: 1 }}
      dpr={[1, 2]}
      frameloop="demand"
      gl={{ antialias: true, alpha: true }}
      fallback={fallback}
    >
      <StudioLighting />
      <directionalLight position={[4, 6, 4]} intensity={2.3} />
      <directionalLight position={[-6, 2, 1]} intensity={1.8} color="#d1e4ff" />
      <ambientLight intensity={0.45} />
      <group rotation={[angle[0], angle[1], 0]}>
        <Part dims={dims} />
      </group>
      <OrbitControls enablePan={false} enableZoom={false} enableDamping={false} />
    </Canvas>
  )
}
