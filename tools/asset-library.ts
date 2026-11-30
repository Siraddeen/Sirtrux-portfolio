import { mkdir, readdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { assetPattern } from '@sirtrux/contracts/assets'

export async function localApprovals(base: string): Promise<string[]> {
  try {
    return JSON.parse(await readFile(join(base, 'asset-approvals.json'), 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
}
export async function localLibrary(base: string) {
  let names: string[]
  try {
    names = await readdir(base)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
  const approvals = new Set(await localApprovals(base))
  return names
    .filter((name) => assetPattern.test(name))
    .map((path) => ({ path, approved: approvals.has(path) }))
}
export async function localApprove(base: string, path: unknown) {
  if (typeof path !== 'string' || !assetPattern.test(path) || !(await stat(join(base, path))).isFile())
    throw new Error('Asset unavailable.')
  const approved = new Set(await localApprovals(base))
  approved.add(path)
  await mkdir(base, { recursive: true })
  const temp = join(base, 'asset-approvals.new')
  await writeFile(temp, JSON.stringify([...approved]))
  await rename(temp, join(base, 'asset-approvals.json'))
  return { path, approved: true }
}
