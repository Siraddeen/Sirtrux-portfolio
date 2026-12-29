import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const studio = 'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_STUDIO_PORT ?? 58174)
const fixtures = process.env.SIRTRUX_SYNTHETIC_CAD
const cube =
  'o PRIVATE_SOURCE_LABEL\nmtllib ignore.mtl\nv 0 0 0\nv 10 0 0\nv 10 10 0\nv 0 10 0\nv 0 0 10\nv 10 0 10\nv 10 10 10\nv 0 10 10\nf 4 3 2 1\nf 5 6 7 8\nf 1 2 6 5\nf 2 3 7 6\nf 3 4 8 7\nf 4 1 5 8'
const input = (name: string, content: string | Buffer) => ({
  name,
  mimeType: 'application/octet-stream',
  buffer: typeof content === 'string' ? Buffer.from(content) : content,
})
async function convert(page: Page, file: ReturnType<typeof input>) {
  await page.getByLabel('Local source').setInputFiles(file)
  await page.getByRole('button', { name: 'Convert locally' }).click()
  await expect(page.locator('.prepared canvas')).toBeVisible()
  await expect(page.locator('.prep-approve input')).toBeEnabled()
}
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (r) => {
    const url = new URL(r.request().url())
    return url.hostname === '127.0.0.1' || url.protocol === 'blob:' ? r.continue() : r.abort()
  })
  await page.goto(studio + '/projects/new')
  await expect(page.locator('.prep')).toHaveCount(0)
  await page.getByRole('button', { name: 'Open local Studio' }).click()
})
test('OBJ preview is local, only approved GLB stages once and opens in public viewer', async ({
  page,
}) => {
  const writes: Buffer[] = []
  await page.route('**/__sirtrux/**', (r) => {
    if (r.request().method() !== 'GET') writes.push(r.request().postDataBuffer()!)
    return r.fulfill({ json: { ok: true } })
  })
  await convert(page, input('private.obj', cube))
  await expect(page.locator('.prepared')).toContainText('12 triangles')
  const stage = page.getByRole('button', { name: 'Stage reviewed GLB' })
  await expect(stage).toBeDisabled()
  const pending = page.waitForEvent('download')
  await page.getByText('Download GLB').click()
  const bytes = readFileSync(await (await pending).path())
  console.log('OBJ bytes', Buffer.byteLength(cube), bytes.length)
  expect(bytes.subarray(0, 4).toString()).toBe('glTF')
  expect(bytes.includes('PRIVATE_SOURCE_LABEL')).toBe(false)
  expect(bytes.includes('private.obj')).toBe(false)
  await page.locator('.prep-approve input').check()
  expect(writes).toHaveLength(0)
  await stage.click()
  await expect(page.getByText('Staged for this revision')).toBeVisible()
  await expect(stage).toHaveCount(0)
  expect(writes).toEqual([bytes])
  await page.goto('/workspace/local-import')
  await page.locator('input[type=file]').setInputFiles(input('display-model.glb', bytes))
  await expect(page.locator('.viewport canvas').first()).toBeVisible()
})
test('STL scale, reset, invalid geometry and unsupported native files', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const file = page.getByLabel('Local source')
  await file.setInputFiles(input('part.CATPart', 'not a model'))
  await expect(page.locator('.prep [role=alert]')).toContainText('Unsupported')
  for (const bad of [
    input('invalid.obj', 'v 0 0 0\nf 1 1 1'),
    input('nan.obj', 'v 0 0 0\nv NaN 1 2\nv 1 1 0\nf 1 2 3'),
    input('bad.stl', 'not STL'),
    input('bad.stp', 'not STEP'),
  ]) {
    await file.setInputFiles(bad)
    await page.getByText('Convert locally').click()
    await expect(page.locator('.prep [role=alert]')).toBeVisible()
    await expect(page.locator('.prepared')).toHaveCount(0)
  }
  const stl =
    'solid test\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid test'
  await file.setInputFiles(input('sample.stl', stl))
  await page.getByLabel('Source units').selectOption('in')
  await page.getByText('Convert locally').click()
  await expect(page.locator('.prepared canvas')).toBeVisible()
  await expect(page.locator('.prepared')).toContainText('25.4 × 0 × 25.4 mm')
  console.log('STL', stl.length, await page.locator('.prepared h4').innerText())
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.getByText('Reset preparation').click()
  await expect(page.locator('.prepared')).toHaveCount(0)
})
test('neutral cube aliases and curved ring profiles', async ({ page }) => {
  test.skip(!fixtures, 'Generate the synthetic test solids first.')
  test.setTimeout(120000)
  for (const suffix of ['step', 'stp', 'iges', 'igs', 'brep']) {
    const file = readFileSync(
      join(fixtures!, 'cube.' + ({ stp: 'step', igs: 'iges' }[suffix] ?? suffix)),
    )
    await convert(page, input('cube.' + suffix, file))
    await expect(page.locator('.prepared')).toContainText('12 triangles · Bounds 10 × 10 × 10 mm')
  }
  await page
    .getByLabel('Local source')
    .setInputFiles(input('ring.step', readFileSync(join(fixtures!, 'ring.step'))))
  const counts: number[] = []
  for (const quality of ['Preview', 'Fine']) {
    await page.getByLabel('Tessellation').selectOption(quality)
    await page.getByText('Convert locally').click()
    await expect(page.locator('.prepared canvas')).toBeVisible()
    counts.push(parseInt(await page.locator('.prepared p').first().innerText()))
  }
  expect(counts[1]).toBeGreaterThan(counts[0])
})

test('cancel terminates work and clears the selection', async ({ page }) => {
  await page.getByLabel('Local source').setInputFiles(input('cancel.obj', cube))
  await page.locator('.prep').evaluate((panel) => {
    const find = (label: string) =>
      Array.from(panel.querySelectorAll('button')).find((b) => b.textContent === label)!
    find('Convert locally').click()
    return new Promise<void>((resolve) =>
      queueMicrotask(() => {
        find('Cancel conversion').click()
        resolve()
      }),
    )
  })
  await expect(page.getByLabel('Local source')).toHaveValue('')
  await expect(page.locator('.prepared')).toHaveCount(0)
  await expect(page.getByText('Convert locally')).toHaveCount(0)
})
test('preview failure permits local download but blocks staging', async ({ page }) => {
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.getByLabel('Local source').setInputFiles(input('no-gl.obj', cube))
  await page.getByText('Convert locally').click()
  await expect(page.getByText(/3D preview unavailable/)).toBeVisible()
  await expect(page.getByText('Download GLB')).toBeVisible()
  await expect(page.locator('.prep-approve input')).toBeDisabled()
  await expect(page.getByText('Stage reviewed GLB')).toBeDisabled()
})
