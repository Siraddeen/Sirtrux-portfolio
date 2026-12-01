import { expect, test } from '@playwright/test'

const studio = 'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_STUDIO_PORT ?? 58174)

test('Studio catalogue filters a saved draft and clears the search', async ({ page }) => {
  const slug = 'catalogue-fixture-' + Date.now()
  await page.goto(studio + '/projects/new')
  await page.getByRole('button', { name: 'Open local Studio' }).click()
  await page.getByLabel('Title', { exact: true }).fill(slug)
  await page.getByLabel('URL slug').fill(slug)
  await page.getByLabel('Summary', { exact: true }).fill('A local catalogue test fixture.')
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page).toHaveURL(/projects\/[\w-]{36}$/)
  await page.goto(studio + '/projects')
  await page.getByRole('searchbox', { name: 'Search projects' }).fill(slug)
  await expect(page.getByRole('link', { name: slug })).toBeVisible()
  await page.getByLabel('Project status').selectOption('Published')
  await expect(page.getByText('No projects match these filters.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('link', { name: slug })).toBeVisible()
})

test('workbench keeps its viewport and properties reachable across widths', async ({ page }) => {
  await page.goto('/workspace/fastener-assembly')
  await expect(page.locator('.viewport canvas').first()).toBeVisible()
  for (const width of [390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width)
    await page.getByRole('checkbox', { name: 'Grid', exact: true }).scrollIntoViewIfNeeded()
    await expect(page.getByRole('checkbox', { name: 'Grid', exact: true })).toBeInViewport()
  }
})
