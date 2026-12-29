import {
  guardLocalReferences,
  localAssetInventory,
  localLifecycle,
  rememberFilename,
} from './lifecycle.ts'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import { resolve, join } from 'node:path'
import type { Plugin } from 'vite'
import { projectSchema } from '@sirtrux/contracts'
import catalogue from '../shared/catalogue.json' with { type: 'json' }
import { assetFields, assetPattern, assetMime, isAssetKind } from '@sirtrux/contracts/assets'
import { maxModelBytes, validateModel } from '@sirtrux/contracts/model'

import { cmsKind, cmsAssetKeys } from '@sirtrux/contracts/cms'
import { cmsState, cmsMutation } from './cms-store.ts'
import { localApprove, localApprovals } from './asset-library.ts'

interface RecordData {
  id: string
  draft: unknown
  published: unknown
  archived: boolean
  version: number
}
// Preserve the existing review records in place. Never run automated tests against them.
const review = process.env.SIRTRUX_STATE_SCOPE === 'review'
const scope = review
  ? 'browser-tests'
  : process.env.SIRTRUX_STATE_SCOPE === 'browser-tests'
    ? 'e2e-isolated'
    : 'workspace'
const base = resolve('.sirtrux-local', scope)
const editorPort = Number(process.env.SIRTRUX_STUDIO_PORT ?? 5174)
const location = join(base, 'records.json')
const read = async (): Promise<RecordData[]> => {
  try {
    return JSON.parse(await readFile(location, 'utf8'))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw e
  }
}
let queue = Promise.resolve()
async function body(req: IncomingMessage, limit: number) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const part of req) {
    const chunk = Buffer.from(part)
    size += chunk.length
    if (size > limit) throw new Error('Upload exceeds size limit.')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}
function json(res: ServerResponse, status: number, value: unknown) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(JSON.stringify(value))
}
export function localPublishing(): Plugin {
  return {
    name: 'sirtrux-local-publishing',
    apply: 'serve',
    configureServer(server) {
      if (server.config.isProduction || (server.config.env.VITE_DATA_MODE || 'local') !== 'local') return
      server.middlewares.use('/__sirtrux', (req, res) => {
        if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? ''))
          return json(res, 404, { error: 'Not found.' })
        const path = new URL(req.url ?? '/', 'http://localhost').pathname
        const editor =
          (!review ||
            ['127.0.0.1:' + editorPort, 'localhost:' + editorPort].includes(req.headers.host ?? '')) &&
          req.headers['x-sirtrux-demo'] === 'studio-loopback' &&
          (!req.headers.origin ||
            req.headers.origin === 'http://127.0.0.1:' + editorPort ||
            req.headers.origin === 'http://localhost:' + editorPort)
        const work = async () => {
          if (req.method === 'GET' && path === '/projects') {
            return json(
              res,
              200,
              (await read()).flatMap((record) => {
                const checked = projectSchema.safeParse(record.published)
                return !record.archived && checked.success ? [checked.data] : []
              }),
            )
          }
          if (path.startsWith('/cms/')) {
            const mode = path.slice(5)
            if (mode === 'editor') {
              if (!editor) return json(res, 404, { error: 'Not found.' })
              if (req.method === 'GET') return json(res, 200, await cmsState(base))
              if (req.method === 'POST') {
                const input = JSON.parse((await body(req, 262144)).toString())
                await guardLocalReferences(base, input.content)
                return json(
                  res,
                  200,
                  await cmsMutation(base, input, async (slug) =>
                    (await read()).some(
                      (record) => projectSchema.safeParse(record.published).data?.slug === slug,
                    ),
                  ),
                )
              }
            } else if (req.method === 'GET') {
              const kind = cmsKind.parse(mode)
              return json(
                res,
                200,
                (await cmsState(base)).records
                  .filter((record) => record.kind === kind && record.published)
                  .map((record) => record.published),
              )
            }
            return json(res, 404, { error: 'Not found.' })
          }
          if (path === '/library' && editor) {
            if (req.method === 'GET')
              return json(res, 200, await localAssetInventory(base, await read()))
            if (req.method === 'POST') {
              const input = JSON.parse((await body(req, 4096)).toString())
              await guardLocalReferences(base, input.path)
              return json(res, 200, await localApprove(base, input.path))
            }
          }
          const asset = path.split('/').at(-1) ?? ''
          if (path.startsWith('/asset/') && assetPattern.test(asset)) {
            const [name, suffix] = asset.split('.')
            if (!name || !suffix) return json(res, 404, { error: 'Asset unavailable.' })
            if (req.method === 'PUT' && editor) {
              await guardLocalReferences(base, asset)
              const bytes = await body(req, maxModelBytes)
              if (!bytes.length) throw new Error('Empty asset.')
              if (suffix === 'glb' || suffix === 'gltf')
                validateModel(Uint8Array.from(bytes).buffer, asset)
              if (suffix === 'pdf' && bytes.subarray(0, 5).toString() !== '%PDF-')
                throw new Error('Expected a PDF file.')
              await mkdir(base, { recursive: true })
              await writeFile(join(base, asset), bytes, { flag: 'wx' })
              await rememberFilename(base, asset, req.headers['x-sirtrux-filename'])
              return json(res, 201, { path: asset })
            }
            const published = (await read()).some((r) => {
              const p = projectSchema.safeParse(r.published)
              return (
                p.success &&
                (assetFields.some((field) => p.data.assets?.[field] === asset) ||
                  p.data.gallery?.includes(asset))
              )
            })
            const cmsPublished =
              !published &&
              !editor &&
              (await cmsState(base)).records.some(
                (record) =>
                  record.published && cmsAssetKeys(record.kind, record.published).includes(asset),
              )
            if (req.method === 'GET' && (published || editor || cmsPublished)) {
              const stream = createReadStream(join(base, asset))
              stream.once('open', () => {
                res.writeHead(200, {
                  'Content-Type': assetMime[suffix],
                  'Cache-Control': 'no-store',
                  'X-Content-Type-Options': 'nosniff',
                })
                stream.pipe(res)
              })
              stream.once('error', () => {
                if (!res.headersSent) json(res, 404, { error: 'Asset unavailable.' })
                else res.destroy()
              })
              return
            }
          }
          if (!editor) return json(res, 404, { error: 'Not found.' })
          if (req.method === 'POST' && path === '/lifecycle')
            return json(
              res,
              200,
              await localLifecycle(base, JSON.parse((await body(req, 4096)).toString()), await read()),
            )
          if (req.method === 'GET' && path === '/studio') return json(res, 200, await read())
          if (req.method !== 'POST' || !['/studio', '/catalogue'].includes(path))
            return json(res, 404, { error: 'Not found.' })
          const command = JSON.parse((await body(req, 1024 * 1024)).toString('utf8'))
          const records = await read()
          const importing = path === '/catalogue'
          if (importing) {
            const project = catalogue.find((item) => item.slug === command.slug)
            if (!project) throw new Error('Unknown catalogue project.')
            if (
              records.some(
                (item) =>
                  projectSchema.safeParse(item.draft).data?.slug === project.slug ||
                  projectSchema.safeParse(item.published).data?.slug === project.slug,
              )
            )
              return json(res, 409, { error: 'Catalogue slug is already used by a project or draft.' })
            Object.assign(command, { action: 'save', content: project, id: undefined })
          }
          const current = records.find((item) => item.id === command.id)
          if (current && current.version !== command.version)
            throw new Error('This draft has changed. Refresh and retry.')
          if (command.id && !current) throw new Error('Project was not found.')
          const record = current ?? {
            id: crypto.randomUUID(),
            draft: null,
            published: null,
            archived: false,
            version: 0,
          }
          if (command.action === 'save') {
            if (record.archived) throw new Error('Restore this project first.')
            const project = projectSchema.parse(command.content)
            const existing = projectSchema.safeParse(record.draft).data
            if (
              !importing &&
              (project.source === 'fixture' || existing?.source === 'fixture') &&
              (existing?.source !== project.source ||
                existing?.slug !== project.slug ||
                existing?.fixture !== project.fixture)
            )
              throw new Error('Catalogue identity cannot be changed.')
            if (
              records.some(
                (item) =>
                  item !== record &&
                  (projectSchema.safeParse(item.draft).data?.slug === project.slug ||
                    projectSchema.safeParse(item.published).data?.slug === project.slug),
              )
            )
              return json(res, 409, { error: 'This slug is already used by another project or draft.' })
            await guardLocalReferences(base, project)
            record.draft = project
          } else if (command.action === 'publish') {
            if (record.archived) throw new Error('Restore this project first.')
            const project = projectSchema.parse(record.draft ?? record.published)
            if (
              records.some(
                (item) =>
                  item !== record && projectSchema.safeParse(item.published).data?.slug === project.slug,
              )
            )
              throw new Error('This slug is already published.')
            for (const field of assetFields) {
              const key = project.assets?.[field]
              if (key) {
                if (!isAssetKind(field, key)) throw new Error('Asset does not match ' + field)
                await readFile(join(base, key))
              }
            }
            if (project.gallery?.length) {
              const approved = await localApprovals(base)
              if (project.gallery.some((key) => !approved.includes(key)))
                throw new Error('Approve every gallery screenshot before publication.')
            }
            record.published = project
          } else if (command.action === 'unpublish') {
            record.draft ??= record.published
            record.published = null
          } else if (command.action === 'archive') {
            record.draft ??= record.published
            record.published = null
            record.archived = true
          } else if (command.action === 'restore') record.archived = false
          else throw new Error('Unsupported project action.')
          record.version++
          if (!current) records.push(record)
          await mkdir(base, { recursive: true })
          const temporary = location + '.new'
          await writeFile(temporary, JSON.stringify(records))
          await rename(temporary, location)
          if (['publish', 'unpublish', 'archive'].includes(command.action))
            server.ws.send({ type: 'custom', event: 'sirtrux:published', data: null })
          return json(res, 200, record)
        }
        const handled = queue.then(work).catch((error: unknown) => {
          if (!res.headersSent)
            json(res, 400, { error: error instanceof Error ? error.message : 'Request failed.' })
        })
        queue = handled.then(() => undefined)
      })
    },
  }
}
