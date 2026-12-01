import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { Project } from '@sirtrux/contracts'

const manifest: Project[] = JSON.parse(readFileSync('shared/catalogue.json', 'utf8'))

const backend = 'https://sirtrux-auth-test.invalid'
const studio = process.env.SIRTRUX_AUTH_TEST_STUDIO_URL
const portfolio = process.env.SIRTRUX_TEST_SUPABASE_PORTFOLIO_URL
const headers = { 'access-control-allow-origin': '*' }

test('catalogue batch keeps a failed item selected for retry and respects owner conflicts', async ({
  page,
}) => {
  test.skip(!studio, 'Requires the mock Supabase Studio server.')
  await page.addInitScript(() =>
    localStorage.setItem(
      'sb-sirtrux-auth-test-auth-token',
      JSON.stringify({
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'fixture-owner' },
      }),
    ),
  )
  const records: {
    id: string
    draft: unknown
    published: unknown
    archived: boolean
    version: number
  }[] = [
    {
      id: 'existing-owner',
      draft: null,
      published: { slug: 'knuckle-joint', source: 'approved' },
      archived: false,
      version: 3,
    },
  ]
  const imports: string[] = []
  let failed = false
  await page.route(backend + '/rest/v1/rpc/*', async (route) => {
    const method = new URL(route.request().url()).pathname.split('/').at(-1)
    if (method === 'is_portfolio_editor') return route.fulfill({ json: true, headers })
    if (method === 'studio_list_projects') return route.fulfill({ json: records, headers })
    const { p_slug: slug } = route.request().postDataJSON()
    imports.push(slug)
    if (slug === 'mechanical-flange' && !failed) {
      failed = true
      return route.fulfill({ status: 503, json: { message: 'Test interruption' }, headers })
    }
    const event = {
      id: slug,
      draft: manifest.find((project) => project.slug === slug),
      published: null,
      archived: false,
      version: 1,
    }
    records.push(event)
    return route.fulfill({ json: event, headers })
  })
  await page.goto(studio + '/catalogue')
  await expect(page.getByText(/Conflict: an existing project/)).toBeVisible()
  await page.getByRole('button', { name: 'Select all available projects' }).click()
  const preview = page.getByRole('button', { name: 'Preview selected projects' })
  const importButton = page.getByRole('button', { name: 'Import selected projects as drafts' })
  await preview.click()
  await importButton.click()
  await expect(page.getByText(/Import failed: Test interruption/)).toBeVisible()
  await expect(preview).toBeEnabled()
  await expect(page.getByRole('checkbox', { name: 'Mechanical flange', exact: true })).toBeChecked()
  await preview.click()
  await importButton.click()
  await expect(page.getByRole('link', { name: 'Open imported draft' })).toHaveCount(8)
  expect(imports).toHaveLength(9)
  expect(imports).not.toContain('knuckle-joint')
  expect(records[0]?.id).toBe('existing-owner')
})

test('Supabase Portfolio shows published fixture geometry and removes it on withdrawal', async ({
  page,
}) => {
  test.skip(!portfolio, 'Requires the mock Supabase Portfolio server.')
  let published = false
  await page.route(backend + '/rest/v1/projects?*', (route) =>
    route.fulfill({
      json: published ? [{ content: manifest[0] }, { content: manifest[8] }] : [],
      headers,
    }),
  )
  await page.route(backend + '/rest/v1/cms_published?*', (route) => route.fulfill({ json: [], headers }))
  await page.goto(portfolio + '/workspace/slider-crank')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  published = true
  await page.goto(portfolio + '/')
  await expect(
    page.locator('#featured').getByText('Slider-crank mechanism', { exact: true }),
  ).toBeVisible()
  await page.goto(portfolio + '/projects?q=flange')
  await expect(page.getByRole('heading', { name: 'Flange engineering drawing' })).toBeVisible()
  await page.goto(portfolio + '/workspace/slider-crank')
  await expect(page.locator('.viewport canvas').first()).toBeVisible()
  published = false
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})
