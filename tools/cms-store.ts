import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  cmsKind,
  cmsSchemas,
  cmsAssetKeys,
  type CmsRecord,
  type CmsEvent,
  type CmsAction,
} from '@sirtrux/contracts/cms'

import { localApprovals } from './asset-library.ts'

type Store = { records: CmsRecord[]; events: CmsEvent[] }
export async function cmsState(base: string): Promise<Store> {
  try {
    return JSON.parse(await readFile(join(base, 'cms.json'), 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { records: [], events: [] }
    throw error
  }
}
export async function cmsMutation(
  base: string,
  input: Record<string, unknown>,
  projectExists: (slug: string) => Promise<boolean>,
) {
  const kind = cmsKind.parse(input.kind)
  const state = await cmsState(base)
  const existing = state.records.find((record) => record.id === input.id && record.kind === kind)
  if (input.id && !existing) throw new Error('Record not found.')
  if (existing && existing.version !== input.version)
    throw new Error('This revision changed. Reload and retry.')
  if (!existing && input.action !== 'save') throw new Error('Save a draft first.')
  if (kind === 'website' && !existing && state.records.some((r) => r.kind === kind))
    throw new Error('Edit the existing website record.')
  const record = existing ?? {
    id: randomUUID(),
    kind,
    draft: null,
    published: null,
    archived: false,
    version: 0,
  }
  if (record.archived && input.action !== 'restore') throw new Error('Restore the record first.')
  switch (input.action) {
    case 'save': {
      const value = cmsSchemas[kind].parse(input.content) as Record<string, unknown>
      const key = kind === 'lab' ? 'slug' : kind === 'benchmark' ? 'runId' : undefined
      if (
        key &&
        state.records.some(
          (r) =>
            r.id !== record.id &&
            r.kind === kind &&
            [r.draft, r.published].some(
              (v) => (v as Record<string, unknown> | null)?.[key] === value[key],
            ),
        )
      )
        throw new Error('A record with this identifier already exists.')
      record.draft = value
      break
    }
    case 'publish': {
      const data = cmsSchemas[kind].parse(record.draft) as Record<string, unknown>
      if (typeof data.project === 'string' && !(await projectExists(data.project)))
        throw new Error('Publish the linked project first.')
      if (Array.isArray(data.featuredProjects)) {
        for (const slug of data.featuredProjects)
          if (!(await projectExists(slug))) throw new Error('Unknown published project: ' + slug)
      }
      const approvals = await localApprovals(base)
      for (const key of cmsAssetKeys(kind, data)) {
        if (!approvals.includes(key)) throw new Error('Approve the asset in the library first.')
        await stat(join(base, key))
      }
      record.published = data
      break
    }
    case 'unpublish':
      record.published = null
      break
    case 'archive':
      record.published = null
      record.archived = true
      break
    case 'restore':
      record.archived = false
      break
    default:
      throw new Error('Unsupported publication action.')
  }
  record.version++
  if (!existing) state.records.push(record)
  state.events.unshift({
    id: randomUUID(),
    recordId: record.id,
    kind,
    action: input.action as CmsAction,
    version: record.version,
    at: new Date().toISOString(),
  })
  await mkdir(base, { recursive: true })
  const temporary = join(base, 'cms.new')
  await writeFile(temporary, JSON.stringify(state))
  await rename(temporary, join(base, 'cms.json'))
  return record
}
