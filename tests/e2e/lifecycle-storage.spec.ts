import { expect, test } from '@playwright/test'

const studio = process.env.SIRTRUX_AUTH_TEST_STUDIO_URL
const backend = 'https://sirtrux-auth-test.invalid'
const path = '20000000-0000-4000-8000-000000000001.png'

test('an interrupted Storage cleanup is visible after refresh and can be retried', async ({ page }) => {
  test.skip(!studio, 'Requires the mocked Supabase Studio server.')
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
  const headers = { 'access-control-allow-origin': '*' }
  let pending = false
  let removed = false
  let complete = false
  let attempts = 0
  await page.route(backend + '/rest/v1/rpc/*', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1)
    if (name === 'is_portfolio_editor') return route.fulfill({ json: true, headers })
    if (name === 'studio_assets')
      return route.fulfill({
        headers,
        json: complete ? [] : [{ path, approved: false, references: [], pending, bytes: 128 }],
      })
    const payload = route.request().postDataJSON()
    expect(payload.p_path).toBe(path)
    if (payload.p_action === 'prepare') pending = true
    if (payload.p_action === 'finish') {
      if (!removed)
        return route.fulfill({ status: 400, json: { message: 'Storage object still exists' }, headers })
      complete = true
    }
    return route.fulfill({ json: { path, complete, bytes: 128 }, headers })
  })
  await page.route(backend + '/storage/v1/object/portfolio-visualizations', async (route) => {
    expect(route.request().method()).toBe('DELETE')
    expect(route.request().postDataJSON()).toEqual({ prefixes: [path] })
    attempts++
    if (attempts === 1)
      return route.fulfill({ status: 503, json: { message: 'Fixture network unavailable' }, headers })
    removed = true
    return route.fulfill({ json: [], headers })
  })
  await page.goto(studio + '/assets')
  const confirm = async () => {
    await page.getByLabel('Type DELETE to confirm').fill('DELETE')
    await page.getByRole('button', { name: 'Confirm permanent deletion' }).click()
  }
  await page.getByRole('button', { name: 'Delete unused asset' }).click()
  await confirm()
  await expect(page.getByText(/Storage cleanup is pending/)).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Retry cleanup' }).click()
  await confirm()
  await expect(page.getByText(/— Deleted/)).toBeVisible()
  expect(attempts).toBe(2)
  expect(complete).toBe(true)
})
