import { useState } from 'react'
import { motionSchema, type JointDefinition, type Motion } from '@sirtrux/contracts'

const empty: JointDefinition = {
  node: 0,
  type: 'revolute',
  axis: [0, 0, 1],
  pivot: [0, 0, 0],
  min: -45,
  max: 45,
  initial: 0,
  amplitude: 30,
  phase: 0,
}
export default function MechanismEditor({
  value,
  onChange,
  disabled,
}: {
  value?: Motion
  onChange: (value?: Motion) => void
  disabled: boolean
}) {
  const [message, setMessage] = useState('')
  const joints = value?.joints ?? []
  function change(next: JointDefinition[]) {
    onChange(next.length ? { version: 1, space: 'parent', joints: next } : undefined)
  }
  function update(index: number, patch: Partial<JointDefinition>) {
    change(joints.map((joint, i) => (i === index ? { ...joint, ...patch } : joint)))
  }
  return (
    <fieldset className="panel" disabled={disabled}>
      <legend>Imported model motion</legend>
      <p>
        Use GLB node indices and parent-local axes. Rotation angles use degrees. Linear offsets and
        pivots use model units.
      </p>
      {joints.map((joint, index) => (
        <div className="joint field-grid" key={index}>
          <label>
            GLB node index
            <input
              type="number"
              min="0"
              value={joint.node}
              onChange={(e) => update(index, { node: Number(e.target.value) })}
            />
          </label>
          <label>
            Parent node index (optional)
            <input
              type="number"
              min="0"
              value={joint.parent ?? ''}
              onChange={(e) =>
                update(index, { parent: e.target.value === '' ? undefined : Number(e.target.value) })
              }
            />
          </label>
          <label>
            Joint type
            <select
              value={joint.type}
              onChange={(e) => update(index, { type: e.target.value as JointDefinition['type'] })}
            >
              <option value="fixed">Fixed</option>
              <option value="revolute">Revolute</option>
              <option value="prismatic">Prismatic</option>
            </select>
          </label>
          {(
            [
              ['min', 'Minimum'],
              ['max', 'Maximum'],
              ['initial', 'Initial pose'],
              ['amplitude', 'Amplitude'],
              ['phase', 'Phase (degrees)'],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                type="number"
                step="any"
                value={joint[key]}
                onChange={(e) => update(index, { [key]: Number(e.target.value) })}
              />
            </label>
          ))}
          {(['axis', 'pivot'] as const).map((key) => (
            <div key={key} className="vector">
              {(['X', 'Y', 'Z'] as const).map((axis, i) => (
                <label key={axis}>
                  {key === 'axis' ? 'Axis' : 'Pivot'} {axis}
                  <input
                    type="number"
                    step="any"
                    value={joint[key][i]}
                    onChange={(e) => {
                      const vector = [...joint[key]] as JointDefinition['axis']
                      vector[i] = Number(e.target.value)
                      update(index, { [key]: vector })
                    }}
                  />
                </label>
              ))}
            </div>
          ))}
          <button type="button" onClick={() => change(joints.filter((_, i) => i !== index))}>
            Remove joint
          </button>
        </div>
      ))}
      <div className="actions">
        <button
          type="button"
          disabled={joints.length >= 40}
          onClick={() =>
            change([...joints, { ...empty, node: Math.max(-1, ...joints.map((j) => j.node)) + 1 }])
          }
        >
          Add joint
        </button>
        <label>
          Import motion JSON{' '}
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              try {
                if (file.size > 64000) throw new Error('Motion files must be under 64 KB.')
                onChange(motionSchema.parse(JSON.parse(await file.text())))
                setMessage('Motion loaded.')
              } catch {
                setMessage('Invalid mechanism schema or joint limits.')
              }
            }}
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              const result = motionSchema.safeParse(value)
              if (!result.success) {
                setMessage('Correct the joint indices, axes, or limits before exporting.')
                return
              }
              const url = URL.createObjectURL(
                new Blob([JSON.stringify(result.data, null, 2)], { type: 'application/json' }),
              )
              const link = document.createElement('a')
              link.href = url
              link.download = 'mechanism.json'
              link.click()
              setTimeout(() => URL.revokeObjectURL(url), 1000)
            }}
          >
            Export motion JSON
          </button>
        )}
      </div>
      {message && <p role="status">{message}</p>}
    </fieldset>
  )
}
