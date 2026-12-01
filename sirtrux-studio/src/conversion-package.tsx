import { useState } from 'react'
import { z } from 'zod'
import { validateModel, maxModelBytes } from '@sirtrux/contracts/model'

const manifestSchema = z.object({
  schemaVersion: z.literal(1),
  converterVersion: z.literal('2.2.0'),
  sourceFormat: z.literal('STEP'),
  model: z.literal('model.glb'),
  sourceHash: z.string().regex(/^[a-f0-9]{64}$/),
  modelSha256: z.string().regex(/^[a-f0-9]{64}$/),
  workingUnits: z.literal('mm'),
  exportUnits: z.literal('m'),
  scale: z.literal(0.001),
  up: z.literal('Y'),
  sourceUnits: z.enum(['mm', 'cm', 'm', 'in', 'unknown']),
  profile: z.enum(['preview', 'balanced', 'high']),
  components: z
    .array(
      z.object({
        id: z.string().min(1),
        nodeIndex: z.number().int().nonnegative(),
        triangles: z.number().int().positive(),
      }),
    )
    .min(1)
    .max(20000),
})
const allowed = [
  'manifest.json',
  'model.glb',
  'validation.json',
  'conversion-report.md',
  'checksums.sha256',
  'preview.png',
]
const presets = ['Original', 'Machined steel', 'Satin aluminum', 'Graphite'] as const

async function verifyModel(files: File[]) {
  if (
    files.length > allowed.length ||
    files.some((file) => !allowed.includes(file.name)) ||
    new Set(files.map((file) => file.name)).size !== files.length
  )
    throw new Error(
      'Select only files from a single converter package. Archives and native CAD files are unsupported.',
    )
  const model = files.find((file) => file.name === 'model.glb')
  const descriptor = files.find((file) => file.name === 'manifest.json')
  if (!model || !descriptor || model.size > maxModelBytes || descriptor.size > 2_000_000)
    throw new Error('Select model.glb and manifest.json within the size limits.')
  const manifest = manifestSchema.parse(JSON.parse(await descriptor.text()))
  const bytes = await model.arrayBuffer()
  validateModel(bytes, model.name)
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
  if (hash !== manifest.modelSha256)
    throw new Error('The model checksum does not match the conversion manifest.')
  const length = new DataView(bytes).getUint32(12, true)
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, length)))
  const indices = new Set(manifest.components.map((component) => component.nodeIndex))
  if (
    indices.size !== manifest.components.length ||
    new Set(manifest.components.map((component) => component.id)).size !== indices.size ||
    manifest.components.some((component) => gltf.nodes?.[component.nodeIndex]?.mesh === undefined)
  )
    throw new Error('Conversion manifest component bindings are invalid.')
  return { model, manifest }
}
export default function ConversionPackage({
  specifications,
  onAppearance,
  onImport,
  disabled,
}: {
  specifications?: Record<string, string>
  onAppearance: (value: string) => void
  onImport: (file: File, metadata: Record<string, string>) => Promise<void>
  disabled: boolean
}) {
  const [result, setResult] = useState<Awaited<ReturnType<typeof verifyModel>>>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <fieldset className="panel" disabled={disabled || busy}>
      <legend>CAD conversion package</legend>
      <label>
        Conversion files{' '}
        <input
          type="file"
          multiple
          accept=".glb,.json,.md,.sha256,.png"
          onChange={async (e) => {
            const files = Array.from(e.target.files ?? [])
            e.target.value = ''
            setResult(undefined)
            setMessage('')
            if (!files.length) return
            setBusy(true)
            try {
              setResult(await verifyModel(files))
            } catch (error) {
              setMessage(error instanceof Error ? error.message : 'Invalid conversion package.')
            } finally {
              setBusy(false)
            }
          }}
        />
      </label>
      {result && (
        <div>
          <p>
            STEP · {result.manifest.profile} · {result.manifest.components.length} components · World
            units m
          </p>
          <p>
            Model checksum verified. Compare the model and dimensions with the source CAD before
            publication.
          </p>
          <button
            type="button"
            onClick={async () => {
              setBusy(true)
              try {
                await onImport(result.model, {
                  'Conversion source': 'STEP',
                  'Source SHA-256': result.manifest.sourceHash,
                  Converter: '2.2.0',
                  'Source units': result.manifest.sourceUnits,
                  'Conversion profile': result.manifest.profile,
                  'CAD validation': 'Requires owner review',
                })
                setResult(undefined)
              } catch (error) {
                setMessage(error instanceof Error ? error.message : 'Could not stage package.')
              } finally {
                setBusy(false)
              }
            }}
          >
            Stage reviewed model
          </button>
        </div>
      )}
      <label>
        Workspace material{' '}
        <select
          value={specifications?.['Workspace material'] ?? 'Original'}
          onChange={(e) => onAppearance(e.target.value)}
        >
          {presets.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      {message && <p role="alert">{message}</p>}
    </fieldset>
  )
}
