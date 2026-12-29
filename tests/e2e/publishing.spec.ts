import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

test('Studio publishes an isolated draft, updates its revision, and revokes its asset', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(75000)
  const studio = 'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_STUDIO_PORT ?? 58174)
  const slug = 'publishing-fixture-' + Date.now()
  const publicPage = await browser.newPage({
    baseURL: 'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_PORTFOLIO_PORT ?? 58173),
  })
  const gallery = await page.context().newPage()
  const card = gallery.locator('h3 a[href="/projects/' + slug + '"]')
  try {
    await gallery.goto('/projects')
    await expect(gallery.locator('h3 a').first()).toBeVisible()
    await page.goto(studio + '/projects/new')
    await expect(page.getByRole('heading', { name: 'Studio demo' })).toBeVisible()
    await page.getByRole('button', { name: 'Open local Studio' }).click()
    await page.getByLabel('Title', { exact: true }).fill('Local publishing fixture')
    await page.getByLabel('URL slug').fill(slug)
    await page
      .getByLabel('Summary', { exact: true })
      .fill('Procedural content for publishing acceptance.')
    await page.getByLabel('Technical documentation').fill('### Test setup\n\nFixture documentation.')
    await page.getByLabel('YouTube video ID').fill('2L0VpPQgbIE')
    await page.getByLabel('Video title').fill('CAD demonstration')
    await page.getByLabel('Show in Engineering Lab').check()
    for (const [label, path] of [
      ['Cover image', 'public/renders/flange.webp'],
      ['GLB or glTF model', 'public/models/triangle.glb'],
      ['Technical PDF', 'public/drawings/flange.pdf'],
    ]) {
      await page.getByLabel(label).setInputFiles(path)
      await expect(page.getByRole('status')).toHaveText(label + ' staged.')
    }
    await page.getByRole('button', { name: 'Save draft' }).click()
    await expect(page).toHaveURL(/projects\/[\w-]{36}$/)
    await publicPage.goto('/projects/' + slug)
    await expect(publicPage.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await expect(card).toHaveCount(0)
    await page.getByRole('button', { name: 'Preview project' }).click()
    await expect(page.getByRole('heading', { name: 'Test setup' })).toBeVisible()
    await page.getByLabel('I reviewed this revision').check()
    await page.getByRole('button', { name: 'Publish revision' }).click()
    await expect(page.getByRole('status')).toHaveText('Revision published.')
    await expect(card).toBeVisible()
    await publicPage.reload()
    await expect(publicPage.getByRole('heading', { name: 'Local publishing fixture' })).toBeVisible()
    await expect(publicPage.getByRole('heading', { name: 'CAD demonstration' })).toBeVisible()
    await publicPage.goto('/lab/' + slug)
    await expect(publicPage.locator('.viewport canvas').first()).toBeVisible()
    const listing = await request.get('/__sirtrux/projects')
    const published = (await listing.json()).find((record: { slug: string }) => record.slug === slug)
    const asset = '/__sirtrux/asset/' + published.assets.model
    const response = await request.get(asset)
    expect(Buffer.compare(await response.body(), readFileSync('public/models/triangle.glb'))).toBe(0)
    await page.getByLabel('Title', { exact: true }).fill('Updated publishing fixture')
    await page.getByRole('button', { name: 'Save draft' }).click()
    await expect(page.getByRole('status')).toHaveText('Draft saved.')
    await publicPage.goto('/projects/' + slug)
    await expect(publicPage.getByRole('heading', { name: 'Local publishing fixture' })).toBeVisible()
    await page.getByLabel('I reviewed this revision').check()
    await page.getByRole('button', { name: 'Publish revision' }).click()
    await expect(page.getByRole('status')).toHaveText('Revision published.')
    await publicPage.reload()
    await expect(publicPage.getByRole('heading', { name: 'Updated publishing fixture' })).toBeVisible()
    await page.getByRole('button', { name: 'Unpublish' }).click()
    await expect(page.getByRole('status')).toHaveText('Project unpublished.')
    await expect(card).toHaveCount(0)
    await publicPage.reload()
    await expect(publicPage.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    expect((await request.get(asset)).status()).toBe(404)
    page.once('dialog', (dialog) => void dialog.accept())
    await page.getByRole('button', { name: 'Archive', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText('Project archived.')
    await gallery.reload()
    await expect(gallery.locator('h3 a').first()).toBeVisible()
    await expect(card).toHaveCount(0)
    expect((await request.get('/__sirtrux/studio')).status()).toBe(404)
  } finally {
    await gallery.close()
    await publicPage.close()
  }
})
