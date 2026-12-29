import { expect, test, type Page } from '@playwright/test'

const studio = 'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_STUDIO_PORT ?? 58174)
async function open(page: Page, path: string) {
  page.on('dialog', (dialog) => dialog.accept())
  await page.goto(studio + path)
  const demo = page.getByRole('button', { name: 'Open local Studio' })
  if (await demo.isVisible()) await demo.click()
}
async function savePublish(page: Page, preview = 'Preview draft') {
  await page.getByRole('button', { name: 'Save draft', exact: true }).click()
  await expect(page.getByText('Draft saved.', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: preview, exact: true }).click()
  await page.getByRole('button', { name: 'Publish revision', exact: true }).click()
  await expect(page.getByText('Revision published.', { exact: true })).toBeVisible()
}
test('independent screenshot Lab entry is published and withdrawn', async ({ page, request }) => {
  await open(page, '/assets')
  const staged = page.waitForResponse(
    (response) => response.request().method() === 'PUT' && response.url().includes('/__sirtrux/asset/'),
  )
  await page.getByLabel('Upload asset').setInputFiles('public/renders/flange.webp')
  const path = new URL((await staged).url()).pathname.split('/').at(-1)!
  await expect(page.getByText('Upload complete. Review assets before approval.')).toBeVisible()
  const item = page.getByRole('listitem').filter({ hasText: path })
  expect((await request.get('/__sirtrux/asset/' + path)).status()).toBe(404)
  await item.getByRole('button', { name: 'Approve asset' }).click()
  await expect(page.getByText('Asset approved.', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Engineering Lab', exact: true }).click()
  await page.getByLabel('Title', { exact: true }).fill('Independent lab fixture')
  const slug = 'independent-lab-' + Date.now()
  await page.getByLabel('Entry slug').fill(slug)
  await page.getByLabel('Description', { exact: true }).fill('A published development screenshot.')
  await page.getByLabel('Display order').fill('12')
  await page.getByRole('combobox', { name: 'Screenshot', exact: true }).selectOption(path)
  await savePublish(page)
  const records = await (await request.get('/__sirtrux/cms/lab')).json()
  expect(records.find((record: { slug: string }) => record.slug === slug).order).toBe(12)
  expect((await request.get('/__sirtrux/asset/' + path)).status()).toBe(200)
  await page.getByRole('button', { name: 'Unpublish', exact: true }).click()
  await expect(page.getByText('Record unpublished.', { exact: true })).toBeVisible()
  expect((await request.get('/__sirtrux/asset/' + path)).status()).toBe(404)
})
test('benchmark report imports as draft and rejects inconsistent totals', async ({ page, request }) => {
  await open(page, '/benchmarks')
  const runId = 'test-fixture-' + Date.now()
  const report = {
    schemaVersion: 1,
    title: 'Imported benchmark fixture',
    runId,
    methodology: 'Local verification fixture',
    provenance: 'fixture',
    total: 5,
    successful: 4,
  }
  const input = page.getByLabel('Import benchmark JSON')
  await input.setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...report, successful: 6 })),
  })
  await expect(page.getByRole('status')).toContainText('inconsistent')
  await input.setInputFiles({
    name: 'fixture.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(report)),
  })
  await expect(page.getByText('Report imported for preview. Save it as a draft.')).toBeVisible()
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.getByText('Draft saved.', { exact: true })).toBeVisible()
  expect(JSON.stringify(await (await request.get('/__sirtrux/cms/benchmark')).json())).not.toContain(
    runId,
  )
  await page.getByRole('button', { name: 'Publish revision', exact: true }).click()
  await expect(page.getByText('Revision published.', { exact: true })).toBeVisible()
  expect(JSON.stringify(await (await request.get('/__sirtrux/cms/benchmark')).json())).toContain(runId)
  await page.getByRole('button', { name: 'Unpublish', exact: true }).click()
  await expect(page.getByText('Record unpublished.', { exact: true })).toBeVisible()
})
test('website content updates after publication and hides its draft', async ({
  page,
  browser,
  baseURL,
}) => {
  await open(page, '/content')
  const publicPage = await browser.newPage({ baseURL })
  try {
    const prior = page.getByRole('button', { name: 'V2.1 fixture homepage', exact: true })
    if (await prior.isVisible()) await prior.click()
    await page.getByLabel('Homepage title').fill('V2.1 fixture homepage')
    await page.getByLabel('Technology description').fill('A local technology content fixture.')
    await page.getByLabel('Contact email').fill('fixture@example.com')
    await publicPage.goto('/')
    await expect(publicPage.getByRole('heading', { name: /Dimensioned drawings/ })).toBeVisible()
    await savePublish(page)
    await publicPage.reload()
    await expect(publicPage.getByRole('heading', { name: 'V2.1 fixture homepage' })).toBeVisible()
    await publicPage.goto('/sirtrux')
    await expect(publicPage.getByText('A local technology content fixture.')).toBeVisible()
    await publicPage.goto('/contact')
    await expect(publicPage.getByRole('link', { name: 'fixture@example.com' })).toBeVisible()
    await page.getByRole('button', { name: 'Unpublish', exact: true }).click()
    await expect(page.getByText('Record unpublished.', { exact: true })).toBeVisible()
  } finally {
    await publicPage.close()
  }
})

test('image-only project publishes multiple approved screenshots', async ({
  page,
  browser,
  baseURL,
}) => {
  await open(page, '/projects/new')
  const slug = 'image-only-fixture-' + Date.now()
  await page.getByLabel('Title', { exact: true }).fill('Image-only engineering fixture')
  await page.getByLabel('URL slug').fill(slug)
  await page.getByLabel('Summary', { exact: true }).fill('Fixture screenshots without a model.')
  await page.getByLabel('Technical documentation').fill('### Image inspection')
  await page
    .getByLabel('Upload gallery screenshots')
    .setInputFiles(['public/renders/flange.webp', 'public/renders/fastener.webp'])
  await expect(page.getByText('Screenshots staged. Approve them before publication.')).toBeVisible()
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Approve screenshot' }).first().click()
    await expect(page.getByRole('button', { name: 'Approve screenshot' })).toHaveCount(1 - i)
  }
  await page.getByRole('button', { name: 'Use as cover', exact: true }).nth(1).click()
  await page.getByRole('button', { name: 'Save draft', exact: true }).click()
  await expect(page).toHaveURL(/projects\/[\w-]{36}$/)
  const publicPage = await browser.newPage({ baseURL })
  try {
    await publicPage.goto('/projects/' + slug)
    await expect(publicPage.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await page.getByRole('button', { name: 'Preview project' }).click()
    await expect(page.getByRole('heading', { name: 'Image inspection' })).toBeVisible()
    await page.getByLabel('I reviewed this revision').check()
    await page.getByRole('button', { name: 'Publish revision' }).click()
    await expect(page.getByText('Revision published.', { exact: true })).toBeVisible()
    await publicPage.reload()
    await expect(
      publicPage.getByRole('heading', { name: 'Image-only engineering fixture' }),
    ).toBeVisible()
    await expect(publicPage.getByRole('img', { name: /engineering image/ })).toHaveCount(2)
    await page.getByRole('button', { name: 'Unpublish', exact: true }).click()
    await expect(page.getByText('Project unpublished.', { exact: true })).toBeVisible()
  } finally {
    await publicPage.close()
  }
})

test('Studio inspects a staged GLB without publishing it', async ({ page, request }) => {
  await open(page, '/models')
  const staged = page.waitForResponse(
    (response) => response.request().method() === 'PUT' && response.url().includes('/__sirtrux/asset/'),
  )
  await page.getByLabel('Upload asset').setInputFiles('public/models/triangle.glb')
  const path = new URL((await staged).url()).pathname.split('/').at(-1)!
  await expect(page.getByText('Upload complete. Review assets before approval.')).toBeVisible()
  await page
    .getByRole('listitem')
    .filter({ hasText: path })
    .getByRole('button', { name: 'Inspect' })
    .click()
  await expect(page.locator('.studio-model canvas')).toBeVisible()
  await expect(page.getByText(/1 meshes · Bounds/)).toBeVisible()
  expect((await request.get('/__sirtrux/asset/' + path)).status()).toBe(404)
})
