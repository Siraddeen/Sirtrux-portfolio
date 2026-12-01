import type { CmsAction, CmsKind, CmsRecord, CmsEvent } from '@sirtrux/contracts/cms'
import { client, local } from './repository'
const headers = { 'x-sirtrux-demo': 'studio-loopback', 'Content-Type': 'application/json' }
async function request<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(
    '/__sirtrux/' + path,
    body === undefined ? { headers } : { method: 'POST', headers, body: JSON.stringify(body) },
  )
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Studio request failed.')
  return data
}
async function rpc<T>(name: string, params?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client!.rpc(name, params)
  if (error) throw new Error(error.message)
  return data
}
export type LibraryAsset = {
  path: string
  approved: boolean
  bytes?: number | null
  filename?: string | null
  mime?: string | null
  uploadedAt?: string | null
  pending?: boolean
  references?: { id: string; kind: string; state: string; title?: string | null }[]
}
export const cmsState = () =>
  local
    ? request<{ records: CmsRecord[]; events: CmsEvent[] }>('cms/editor')
    : rpc<{ records: CmsRecord[]; events: CmsEvent[] }>('studio_cms_state')
export const library = () =>
  local ? request<LibraryAsset[]>('library') : rpc<LibraryAsset[]>('studio_assets')
export const approve = (path: string) =>
  local ? request('library', { path }) : rpc('studio_approve_asset', { p_path: path })
export function changeCms(kind: CmsKind, action: CmsAction, record?: CmsRecord, content?: unknown) {
  return local
    ? request<CmsRecord>('cms/editor', {
        kind,
        action,
        id: record?.id,
        version: record?.version,
        content,
      })
    : rpc<CmsRecord>('studio_cms_action', {
        p_kind: kind,
        p_action: action,
        p_id: record?.id ?? null,
        p_version: record?.version ?? null,
        p_content: content ?? null,
      })
}

type Cleanup = { path: string; complete: boolean; bytes?: number | null }
type Deleted = { pending: string[]; retained: string[]; alreadyDeleted?: boolean }

export const deleteRecord = (kind: string, id: string, version: number, cleanup: boolean) =>
  local
    ? request<Deleted>('lifecycle', { action: 'record', kind, id, version, cleanup })
    : rpc<Deleted>('studio_delete_record', {
        p_kind: kind,
        p_id: id,
        p_version: version,
        p_cleanup: cleanup,
      })

export async function assetLifecycle(path: string): Promise<Cleanup> {
  if (local) return request<Cleanup>('lifecycle', { action: 'asset', path })
  const params = { p_path: path }
  const reserved = await rpc<Cleanup>('studio_asset_cleanup_action', { ...params, p_action: 'prepare' })
  if (reserved.complete) return reserved
  const { error } = await client!.storage.from('portfolio-visualizations').remove([path])
  if (error) {
    // The storage response may have been lost after a completed removal.
    try {
      return await rpc<Cleanup>('studio_asset_cleanup_action', { ...params, p_action: 'finish' })
    } catch {
      throw new Error('Storage cleanup is pending. Retry in Asset Library. ' + error.message)
    }
  }
  return rpc<Cleanup>('studio_asset_cleanup_action', { ...params, p_action: 'finish' })
}
