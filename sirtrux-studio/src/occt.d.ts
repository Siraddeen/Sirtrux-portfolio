declare module 'occt-import-js' {
  type MeshData = { attributes: { position: { array: number[] } }; index: { array: number[] } }
  type Reader = (
    data: Uint8Array,
    params: Record<string, string | number>,
  ) => { success: boolean; meshes: MeshData[] }
  export default function load(options: {
    locateFile: (path: string) => string
    print: () => void
    printErr: () => void
  }): Promise<{ ReadStepFile: Reader; ReadIgesFile: Reader; ReadBrepFile: Reader }>
}
