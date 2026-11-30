import { useEffect, useState } from 'react'
import { isAssetKind } from '@sirtrux/contracts'
import { library, approve, type LibraryAsset } from './cms-api'
import { stage } from './repository'
export default function ProjectImages({
  cover,
  paths,
  onChange,
  onCover,
  disabled,
}: {
  cover?: string
  paths: string[]
  onChange: (paths: string[]) => void
  onCover: (path: string) => void
  disabled: boolean
}) {
  const [items, setItems] = useState<LibraryAsset[]>([])
  const [selected, setSelected] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    let active = true
    void library()
      .then((value) => {
        if (active) setItems(value)
      })
      .catch(() => {
        if (active) setMessage('Asset library unavailable.')
      })
    return () => {
      active = false
    }
  }, [])
  return (
    <fieldset className="panel" disabled={disabled || busy}>
      <legend>Engineering screenshots</legend>
      <label>
        Upload gallery screenshots
        <input
          type="file"
          multiple
          accept=".webp,.png,.jpg,.jpeg"
          onChange={async (event) => {
            const files = Array.from(event.target.files ?? [])
            event.target.value = ''
            if (!files.length) return
            setBusy(true)
            setMessage('')
            const next = [...paths]
            try {
              if (next.length + files.length > 20) throw new Error('Use up to 20 gallery images.')
              for (const file of files) next.push(await stage('image', file))
              onChange(next)
              setItems(await library())
              setMessage('Screenshots staged. Approve them before publication.')
            } catch (error) {
              setMessage(error instanceof Error ? error.message : 'Upload failed.')
            } finally {
              setBusy(false)
            }
          }}
        />
      </label>
      <div className="actions">
        <label>
          Reusable image
          <select value={selected} onChange={(event) => setSelected(event.target.value)}>
            <option value="">Select image</option>
            {items
              .filter((item) => isAssetKind('image', item.path))
              .map((item) => (
                <option key={item.path} value={item.path}>
                  {item.path}
                </option>
              ))}
          </select>
        </label>
        <button
          type="button"
          disabled={!selected || paths.includes(selected) || paths.length >= 20}
          onClick={() => onChange([...paths, selected])}
        >
          Add to gallery
        </button>
        <button type="button" disabled={!selected} onClick={() => onCover(selected)}>
          Use as cover
        </button>
      </div>
      <ul>
        {paths.map((path, index) => (
          <li key={path}>
            <span>
              {path}
              {cover === path ? ' · Cover' : ''}
            </span>
            <div className="actions">
              <button type="button" onClick={() => onCover(path)}>
                Use as cover
              </button>
              <button
                type="button"
                disabled={index === 0}
                onClick={() => {
                  const next = [...paths]
                  ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
                  onChange(next)
                }}
              >
                Move up
              </button>
              {!items.find((item) => item.path === path)?.approved && (
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Approve this screenshot for public use when published?')) return
                    setBusy(true)
                    try {
                      await approve(path)
                      setItems(await library())
                      setMessage('Screenshot approved.')
                    } catch (error) {
                      setMessage(error instanceof Error ? error.message : 'Approval failed.')
                    } finally {
                      setBusy(false)
                    }
                  }}
                >
                  Approve screenshot
                </button>
              )}
              <button type="button" onClick={() => onChange(paths.filter((item) => item !== path))}>
                Remove from gallery
              </button>
            </div>
          </li>
        ))}
      </ul>
      {message && <p role="status">{message}</p>}
    </fieldset>
  )
}
