import { expect, test } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'

const studio = 'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_STUDIO_PORT ?? 58174)
const headers = { 'x-sirtrux-demo': 'studio-loopback' }

test('deleting a draft and its unused file preserves a shared model', async ({ page, request }) => {
  const model = randomUUID() + '.glb'
  const pdf = randomUUID() + '.pdf'
  for (const [key, filename] of [
    [model, 'public/models/triangle.glb'],
    [pdf, 'public/drawings/flange.pdf'],
  ]) {
    expect(
      (await request.put('/__sirtrux/asset/' + key, { headers, data: readFileSync(filename) })).ok(),
    ).toBe(true)
  }
  const first = await (
    await request.post('/__sirtrux/studio', {
      headers,
      data: {
        action: 'save',
        content: {
          slug: 'delete-' + randomUUID(),
          title: 'Disposable project',
          category: 'CAD',
          software: 'Fixture',
          summary: 'Test only',
          source: 'approved',
          date: '2026-12-01',
          assets: { model, pdf },
        },
      },
    })
  ).json()
  const second = await (
    await request.post('/__sirtrux/studio', {
      headers,
      data: {
        action: 'save',
        content: {
          ...first.draft,
          title: 'Retained project',
          slug: 'retain-' + randomUUID(),
          assets: { model },
        },
      },
    })
  ).json()
  expect(
    (await request.post('/__sirtrux/lifecycle', { data: { action: 'asset', path: pdf } })).status(),
  ).toBe(404)
  await page.goto(studio + '/projects/' + first.id)
  await page.getByRole('button', { name: 'Open local Studio' }).click()
  await page.getByRole('button', { name: 'Preview permanent deletion' }).click()
  await expect(page.getByText(/Shared — retained/)).toBeVisible()
  await page.getByLabel('Also delete eligible unused uploads').check()
  const confirm = page.getByRole('button', { name: 'Confirm permanent deletion' })
  await expect(confirm).toBeDisabled()
  await page.getByLabel('Type DELETE to confirm').fill('DELETE')
  await confirm.click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(page.getByText(/Record deleted/)).toBeVisible()
  expect((await request.get('/__sirtrux/asset/' + pdf, { headers })).status()).toBe(404)
  expect((await request.get('/__sirtrux/asset/' + model, { headers })).ok()).toBe(true)
  const records = await (await request.get('/__sirtrux/studio', { headers })).json()
  expect(records.find((item: { id: string }) => item.id === first.id)).toBeUndefined()
  expect(records.find((item: { id: string }) => item.id === second.id)).toBeDefined()
})

test('bulk asset cleanup removes synthetic GLB and PDF objects', async ({ page, request }) => {
  const glb = randomUUID() + '.glb'
  const pdf = randomUUID() + '.pdf'
  for (const [key, file] of [
    [glb, 'public/models/triangle.glb'],
    [pdf, 'public/drawings/flange.pdf'],
  ]) {
    expect(
      (await request.put('/__sirtrux/asset/' + key, { headers, data: readFileSync(file) })).ok(),
    ).toBe(true)
  }
  await page.goto(studio + '/assets')
  await page.getByRole('button', { name: 'Open local Studio' }).click()
  for (const asset of [glb, pdf]) await page.getByRole('checkbox', { name: 'Select ' + asset }).check()
  await page.getByRole('button', { name: 'Review deletion (2)' }).click()
  await page.getByLabel('Type DELETE to confirm').fill('DELETE')
  await page.getByRole('button', { name: 'Confirm permanent deletion' }).click()
  for (const asset of [glb, pdf]) {
    await expect(page.getByText(new RegExp(asset + ' — Deleted'))).toBeVisible()
    expect((await request.get('/__sirtrux/asset/' + asset, { headers })).status()).toBe(404)
  }
})
