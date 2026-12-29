import load from 'occt-import-js'
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { triangleLimit } from './prepare'

export async function tessellate(data: ArrayBuffer, ext: string, deflection: number) {
  const occt = await load({
    locateFile: () => '/node_modules/occt-import-js/dist/occt-import-js.wasm',
    print: () => {},
    printErr: () => {},
  })
  const params = {
    linearUnit: 'millimeter',
    linearDeflectionType: 'absolute_value',
    linearDeflection: deflection,
    angularDeflection: 0.5,
  }
  const read =
    ext === 'brep' ? occt.ReadBrepFile : ext.startsWith('ig') ? occt.ReadIgesFile : occt.ReadStepFile
  const result = read(new Uint8Array(data), params)
  if (!result.success || !result.meshes?.length)
    throw Error('No tessellated surfaces. Check the format or export a solid as STEP.')
  let count = 0
  return result.meshes.map((mesh) => {
    const xyz = mesh.attributes.position.array,
      indices = mesh.index.array
    count += indices.length / 3
    if (count > triangleLimit || xyz.length > 9 * triangleLimit)
      throw Error('Too much geometry. Choose Preview or split the source.')
    if (xyz.length % 3 || indices.some((i) => !Number.isInteger(i) || i < 0 || i >= xyz.length / 3))
      throw Error('Invalid surface indices.')
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    g.setIndex(indices)
    return g
  })
}
