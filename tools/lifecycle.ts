import { readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { assetMime, assetPattern } from '@sirtrux/contracts/assets'
import { localApprovals, localLibrary } from './asset-library.ts'
import { cmsState } from './cms-store.ts'

type RecordView = { id: string; draft: unknown; published: unknown; archived: boolean; version: number }
type Cleanup = { path: string; bytes: number | null; complete: boolean }
type Usage = { id: string; kind: string; title?: string; state: string }

export function contentKeys(value: unknown): Set<string> {
  const references = new Set<string>()
  function visit(item: unknown) {
    if (typeof item === 'string') {
      for (const m of item.matchAll(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|png|jpe?g|pdf|glb|gltf)/gi,
      )) {
        if (assetPattern.test(m[0].toLowerCase())) references.add(m[0].toLowerCase())
      }
    } else if (item && typeof item === 'object') {
      for (const child of Object.values(item)) visit(child)
    }
  }
  visit(value)
  return references
}

const missing = (error: unknown) => (error as NodeJS.ErrnoException).code === 'ENOENT'
async function readState<T>(base: string, filename: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(join(base, filename), 'utf8'))
  } catch (error) {
    if (missing(error)) return fallback
    throw error
  }
}
async function writeState(base: string, filename: string, data: unknown) {
  const temp = join(base, filename + '.new')
  await writeFile(temp, JSON.stringify(data))
  await rename(temp, join(base, filename))
}
const cleanupState = (base: string) => readState<Record<string, Cleanup>>(base, 'cleanup.json', {})
const uploadedNames = (base: string) => readState<Record<string, string>>(base, 'asset-names.json', {})
export async function rememberFilename(
  base: string,
  path: string,
  header: string | string[] | undefined,
) {
  if (typeof header !== 'string' || header.length > 3072) return
  let name: string | undefined
  try {
    name = decodeURIComponent(header).split(/[\\/]/).at(-1)?.slice(0, 255)
  } catch {
    return
  }
  if (!name) return
  const names = await uploadedNames(base)
  names[path] = name
  await writeState(base, 'asset-names.json', names)
}
export async function guardLocalReferences(base: string, value: unknown) {
  const state = await cleanupState(base)
  for (const key of contentKeys(value))
    if (state[key]) throw new Error('An attached asset is reserved for cleanup or has been deleted.')
}

async function usageIndex(base: string, projects: RecordView[]) {
  const index = new Map<string, Usage[]>()
  const cms = await cmsState(base)
  for (const record of [...projects.map((p) => ({ ...p, kind: 'project' })), ...cms.records]) {
    for (const [value, state] of [
      [record.draft, record.archived ? 'archived draft' : 'draft'],
      [record.published, 'published'],
    ] as const) {
      const title =
        value && typeof value === 'object' && 'title' in value ? String(value.title) : undefined
      for (const key of contentKeys(value)) {
        const refs = index.get(key) ?? []
        refs.push({ id: record.id, kind: record.kind, state, title })
        index.set(key, refs)
      }
    }
  }
  return index
}

export async function localAssetInventory(base: string, projects: RecordView[]) {
  const index = await usageIndex(base, projects)
  const state = await cleanupState(base)
  const names = await uploadedNames(base)
  const files = await localLibrary(base)
  const paths = new Set([
    ...files.map((file) => file.path),
    ...Object.values(state)
      .filter((file) => !file.complete)
      .map((file) => file.path),
  ])
  return Promise.all(
    [...paths].map(async (path) => {
      const file = await stat(join(base, path)).catch((error: unknown) => {
        if (!missing(error)) throw error
        return undefined
      })
      return {
        path,
        references: index.get(path) ?? [],
        pending: !!state[path] && !state[path].complete,
        bytes: file?.size ?? state[path]?.bytes,
        filename: names[path],
        uploadedAt: file?.birthtime.toISOString(),
        mime: assetMime[path.split('.').at(-1) ?? ''],
        approved: !!files.find((asset) => asset.path === path)?.approved,
      }
    }),
  )
}

async function reserve(base: string, path: string, index: Map<string, Usage[]>) {
  if (!assetPattern.test(path)) throw new Error('Invalid managed asset key.')
  if (index.has(path)) throw new Error('Asset is still referenced.')
  const state = await cleanupState(base)
  if (state[path]) return state[path]
  const file = await stat(join(base, path)).catch((error: unknown) => {
    if (!missing(error)) throw error
    return undefined
  })
  if (!file?.isFile()) return undefined
  const result = { path, bytes: file.size, complete: false }
  state[path] = result
  await writeState(base, 'cleanup.json', state)
  return result
}

export async function localLifecycle(
  base: string,
  input: Record<string, unknown>,
  projects: RecordView[],
) {
  if (input.action === 'asset') {
    const path = typeof input.path === 'string' ? input.path : ''
    const result = await reserve(base, path, await usageIndex(base, projects))
    if (!result) throw new Error('Managed asset not found.')
    if (result.complete) return result
    await unlink(join(base, path)).catch((error: unknown) => {
      if (!missing(error)) throw error
    })
    await writeState(
      base,
      'asset-approvals.json',
      (await localApprovals(base)).filter((key) => key !== path),
    )
    const names = await uploadedNames(base)
    delete names[path]
    await writeState(base, 'asset-names.json', names)
    const state = await cleanupState(base)
    state[path] = { ...result, complete: true }
    await writeState(base, 'cleanup.json', state)
    return state[path]
  }
  if (input.action !== 'record' || typeof input.id !== 'string' || typeof input.kind !== 'string')
    throw new Error('Invalid lifecycle request.')
  const project = input.kind === 'project'
  if (!['project', 'lab', 'video', 'benchmark', 'document', 'website'].includes(input.kind))
    throw new Error('Record type is protected.')
  const audit = await readState<{ id: string; kind: string; version: number; at: string }[]>(
    base,
    'deletion-log.json',
    [],
  )
  if (
    audit.some(
      (item) => item.id === input.id && item.kind === input.kind && item.version === input.version,
    )
  )
    return { pending: [], retained: [], alreadyDeleted: true }
  const cms = await cmsState(base)
  const record = project
    ? projects.find((item) => item.id === input.id)
    : cms.records.find((item) => item.kind === input.kind && item.id === input.id)
  if (!record || record.version !== input.version)
    throw new Error('Record unavailable or revision changed.')
  if (record.published) throw new Error('Withdraw this record before deleting.')
  const remaining = project ? projects.filter((item) => item.id !== record.id) : projects
  if (project) await writeState(base, 'records.json', remaining)
  else
    await writeState(base, 'cms.json', {
      records: cms.records.filter((item) => item.id !== record.id),
      events: cms.events.filter((item) => item.recordId !== record.id),
    })
  audit.push({ id: record.id, kind: input.kind, version: record.version, at: new Date().toISOString() })
  await writeState(base, 'deletion-log.json', audit)
  const pending: string[] = []
  const retained: string[] = []
  const index = await usageIndex(base, remaining)
  for (const path of contentKeys(record.draft)) {
    if (input.cleanup === true && !index.has(path) && (await reserve(base, path, index)))
      pending.push(path)
    else retained.push(path)
  }
  return { pending, retained }
}
