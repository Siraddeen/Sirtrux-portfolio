import { useEffect, useState, type ReactNode } from 'react'
import { assetLifecycle, deleteRecord, library, type LibraryAsset } from './cms-api'

export const storageSize = (bytes?: number | null) =>
  bytes == null ? 'Size unavailable' : (bytes / (1024 * 1024)).toFixed(2) + ' MiB'

export function assetState(asset: LibraryAsset) {
  return asset.pending
    ? 'Pending cleanup'
    : !asset.references
      ? 'Unknown'
      : asset.references.length
        ? 'Used'
        : 'Unused'
}
export const canDelete = (asset: LibraryAsset) => !!asset.references && asset.references.length === 0

export async function cleanupAssets(paths: string[]) {
  const outcomes = []
  for (const path of paths) {
    try {
      const result = await assetLifecycle(path)
      outcomes.push(path + ' — Deleted · ' + storageSize(result.bytes))
    } catch (error) {
      outcomes.push(path + ' — ' + (error instanceof Error ? error.message : 'Cleanup failed'))
    }
  }
  return outcomes
}

export function DeleteConfirmation({
  title,
  children,
  busy,
  confirm,
  cancel,
}: {
  title: string
  children: ReactNode
  busy: boolean
  confirm: () => void
  cancel: () => void
}) {
  const [typed, setTyped] = useState('')
  return (
    <form
      className="panel"
      aria-label={title}
      onSubmit={(event) => {
        event.preventDefault()
        if (!busy && typed === 'DELETE') confirm()
      }}
    >
      <h3>{title}</h3>
      {children}
      <p>This action is permanent.</p>
      <label>
        Type DELETE to confirm
        <input
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          disabled={busy}
        />
      </label>
      <div className="actions">
        <button className="danger" disabled={typed !== 'DELETE' || busy}>
          Confirm permanent deletion
        </button>
        <button type="button" disabled={busy} onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export function RecordDangerZone({
  record,
  title,
  slug,
  kind,
  disabled,
  onDeleted,
}: {
  record: { id: string; version: number; published: unknown; archived: boolean }
  title: string
  slug?: string
  kind: string
  disabled?: boolean
  onDeleted: (message: string) => void
}) {
  const [preview, setPreview] = useState<{ version: number; assets: LibraryAsset[] }>()
  const assets = preview?.version === record.version ? preview.assets : undefined
  const [open, setOpen] = useState(false)
  const [cleanup, setCleanup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!open) return
    let active = true
    void library().then(
      (values) => {
        if (active)
          setPreview({
            version: record.version,
            assets: values.filter((asset) => asset.references?.some((ref) => ref.id === record.id)),
          })
      },
      () => {
        if (active) setMessage('Asset usage unavailable. Close the preview and retry.')
      },
    )
    return () => {
      active = false
    }
  }, [open, record.id, record.version])
  async function remove() {
    if (!assets || busy || disabled || record.published) return
    setBusy(true)
    setMessage('')
    try {
      const result = await deleteRecord(kind, record.id, record.version, cleanup)
      const outcomes = await cleanupAssets(result.pending)
      onDeleted(
        [
          'Record deleted.',
          result.retained.length ? 'Assets retained: ' + result.retained.join(', ') : '',
          ...outcomes,
        ]
          .filter(Boolean)
          .join(' '),
      )
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Deletion failed.')
    } finally {
      setBusy(false)
    }
  }
  const eligible =
    assets?.filter((asset) => asset.references?.every((ref) => ref.id === record.id)) ?? []
  return (
    <section className="panel">
      <h2>Danger Zone</h2>
      {record.published ? (
        <p>Withdraw this record before deleting it.</p>
      ) : (
        <button
          type="button"
          className="danger"
          disabled={disabled || open}
          onClick={() => setOpen(true)}
        >
          Preview permanent deletion
        </button>
      )}
      {open && !record.published && (
        <DeleteConfirmation
          title={'Permanently delete ' + title}
          busy={busy || !assets || !!disabled}
          confirm={() => void remove()}
          cancel={() => {
            setOpen(false)
            setCleanup(false)
            setPreview(undefined)
            setMessage('')
          }}
        >
          <p>
            {record.archived ? 'Archived' : 'Unpublished'} · Revision {record.version} · {record.id}
            {slug ? ' · ' + slug : ''}
          </p>
          <p>
            The record, draft and publication history will be removed. A minimal deletion audit entry
            will be retained.
          </p>
          {assets ? (
            assets.length ? (
              <ul>
                {assets.map((asset) => (
                  <li key={asset.path}>
                    {asset.filename || asset.path} · {asset.path.split('.').at(-1)} ·{' '}
                    {storageSize(asset.bytes)} ·{' '}
                    {eligible.includes(asset) ? 'Eligible after record deletion' : 'Shared — retained'}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No associated managed uploads found.</p>
            )
          ) : (
            <p role="status">Checking uploaded assets…</p>
          )}
          <label>
            <input
              type="checkbox"
              checked={cleanup}
              onChange={(event) => setCleanup(event.target.checked)}
            />{' '}
            Also delete eligible unused uploads
          </label>
          {cleanup && (
            <p>
              Known reclaimable size{' '}
              {storageSize(eligible.reduce((sum, asset) => sum + (asset.bytes ?? 0), 0))}. Sizes for some
              objects may be unavailable.
            </p>
          )}
        </DeleteConfirmation>
      )}
      {message && <p role="alert">{message}</p>}
    </section>
  )
}
