import { expect, test } from '@playwright/test'

test('homepage, gallery deep link and drawing', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Dimensioned drawings/ })).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Diameter' })).toHaveValue('160')
  await page.getByRole('link', { name: 'View projects' }).click()
  await page.getByRole('textbox', { name: 'Search projects' }).fill('flange')
  await expect(page.getByRole('status')).toHaveText('2 projects')
  await page.getByRole('combobox', { name: 'Category' }).selectOption('2D Drafting')
  await expect(page.getByRole('status')).toHaveText('1 project')
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Search projects' })).toHaveValue('flange')
  await page.getByRole('button', { name: 'List view' }).click()
  await expect(page.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('heading', { name: 'Flange engineering drawing' }).getByRole('link').click()
  await expect(page.getByRole('img', { name: 'Dimensioned engineering drawing' })).toBeVisible()
  await page
    .getByRole('button', { name: 'Zoom in', exact: true })
    .filter({ has: page.locator('svg') })
    .click()
  await expect(page.getByRole('img', { name: 'Dimensioned engineering drawing' })).toHaveAttribute(
    'style',
    /scale\(1.25\)/,
  )
  expect(errors).toEqual([])
})
test('responsive navigation, theme persistence and missing route', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Engineering Lab', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Engineering Lab', exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Switch theme/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.goto('/missing')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})
test('benchmark provenance and local administration state', async ({ page }) => {
  await page.goto('/benchmarks')
  await expect(page.getByText('No recorded benchmark runs have been published.')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Include illustrative data' }).check()
  await expect(page.getByRole('heading', { name: 'Example run comparison' })).toBeVisible()
  await expect(page.getByText('illustrative', { exact: true })).toBeVisible()
  await page.goto('/admin/login')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})

test('published study preview, readable report and inquiry', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route('**/__sirtrux/projects', (route) =>
    route.fulfill({
      json: [
        {
          slug: 'test-study',
          title: 'Test bearing housing',
          source: 'approved',
          summary: 'Browser test for a public project',
          category: '2D Drafting',
          date: '2025-01-01',
          software: 'Test CAD',
          image: '/renders/housing.webp',
          caseStudy: '# Test report\n\n| Check | Result |\n| --- | --- |\n| Example | Test |',
        },
      ],
    }),
  )
  await page.goto('/')
  await page.locator('.folio[href="/projects/test-study"]').click()
  await page.locator('summary').click()
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.getByRole('cell', { name: 'Example' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.locator('.project-heading a[href="/contact"]').click()
  await expect(page.locator('a[href*="subject="]')).toBeVisible()
  await expect(page.locator('a[href*="cadcrowd.com"]')).toBeVisible()
})
test('WebGL unavailable leaves a static route back to the project', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/workspace/slider-crank')
  await expect(page.locator('.viewport-fallback img')).toBeVisible()
  await page.locator('.viewport-fallback a').click()
  await expect(page).toHaveURL(/projects\/slider-crank$/)
})
