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
export type LibraryAsset = { path: string; approved: boolean }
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
