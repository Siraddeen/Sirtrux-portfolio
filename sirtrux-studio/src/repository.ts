import { createClient } from '@supabase/supabase-js'
import { assetMime, isAssetKind, type AssetField, type Project } from '@sirtrux/contracts'
import { maxModelBytes, validateModel } from '@sirtrux/contracts/model'

const mode = import.meta.env.VITE_DATA_MODE ?? 'local'
function backendUrl(value: string | undefined) {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.username || url.password || url.search || url.hash || url.pathname !== '/') return null
    if (url.protocol === 'https:') return url.origin
    return import.meta.env.DEV &&
      url.protocol === 'http:' &&
      ['localhost', '127.0.0.1'].includes(url.hostname)
      ? url.origin
      : null
  } catch {
    return null
  }
}
const url = backendUrl(import.meta.env.VITE_SUPABASE_URL)
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const local = import.meta.env.DEV && mode === 'local'
export const client =
  mode === 'supabase' && url && /^sb_publishable_/.test(key ?? '')
    ? createClient(url, key, { auth: { flowType: 'pkce' } })
    : null
const headers = { 'x-sirtrux-demo': 'studio-loopback' }
export type RecordData = {
  id: string
  draft: Project | null
  published: Project | null
  archived: boolean
  version: number
}
export type Action = 'save' | 'publish' | 'unpublish' | 'archive' | 'restore'
async function json<T>(response: Response): Promise<T> {
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Studio request failed.')
  return data as T
}
export async function list(): Promise<RecordData[]> {
  if (local) return json(await fetch('/__sirtrux/studio', { headers }))
  const { data, error } = await client!.rpc('studio_list_projects')
  if (error) throw error
  return data
}
export async function mutate(
  action: Action,
  record?: RecordData,
  content?: Project,
): Promise<RecordData> {
  if (local)
    return json(
      await fetch('/__sirtrux/studio', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, id: record?.id, version: record?.version, content }),
      }),
    )
  const { data, error } = await client!.rpc('studio_project_action', {
    p_action: action,
    p_id: record?.id ?? null,
    p_version: record?.version ?? null,
    p_content: content ?? null,
  })
  if (error) throw error
  return data
}
export async function stage(field: AssetField, file: File) {
  const suffix = file.name.split('.').at(-1)?.toLowerCase() ?? ''
  const path = crypto.randomUUID() + '.' + suffix
  if (!isAssetKind(field, path)) throw new Error('Unsupported format for ' + field + '.')
  if (!file.size || file.size > maxModelBytes) throw new Error('Select a non-empty file up to 40 MB.')
  if (field === 'model') validateModel(await file.arrayBuffer(), file.name)
  if (field === 'pdf' && (await file.slice(0, 5).text()) !== '%PDF-') throw new Error('Expected a PDF.')
  if (field === 'image') {
    const image = await createImageBitmap(file)
    image.close()
  }
  if (local) await json(await fetch('/__sirtrux/asset/' + path, { method: 'PUT', headers, body: file }))
  else {
    const { error } = await client!.storage
      .from('portfolio-visualizations')
      .upload(path, file, { contentType: assetMime[suffix], upsert: false })
    if (error) throw error
  }
  return path
}
export async function previewAsset(key: string) {
  if (local) {
    const response = await fetch('/__sirtrux/asset/' + key, { headers })
    if (!response.ok) throw new Error('Could not open the staged asset.')
    return URL.createObjectURL(await response.blob())
  }
  const { data, error } = await client!.storage
    .from('portfolio-visualizations')
    .createSignedUrl(key, 300)
  if (error) throw error
  return data.signedUrl
}
