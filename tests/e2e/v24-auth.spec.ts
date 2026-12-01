import { expect, test } from '@playwright/test'

const mockStudio = process.env.SIRTRUX_AUTH_TEST_STUDIO_URL
const productionStudio = process.env.SIRTRUX_PROD_TEST_STUDIO_URL
const backend = 'https://sirtrux-auth-test.invalid'

test('Google OAuth uses PKCE and ignores an arbitrary return destination', async ({ page }) => {
  test.skip(!mockStudio, 'Requires the dedicated Vite Studio with mock Supabase configuration.')
  await page.route(backend + '/auth/v1/authorize?*', (route) =>
    route.fulfill({ contentType: 'text/plain', body: 'Mock OAuth endpoint' }),
  )
  await page.goto(mockStudio + '/projects/new?next=https://elsewhere.invalid')
  await expect(page.getByRole('heading', { name: 'Owner sign in' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'New project' })).toHaveCount(0)
  const authorization = page.waitForRequest((request) =>
    request.url().startsWith(backend + '/auth/v1/authorize?'),
  )
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  const params = new URL((await authorization).url()).searchParams
  expect(params.get('provider')).toBe('google')
  expect(params.get('redirect_to')).toBe(mockStudio + '/auth/callback')
  expect(params.get('code_challenge_method')?.toLowerCase()).toBe('s256')
  expect(params.get('code_challenge')).toBeTruthy()
})

test('Studio distinguishes an authenticated non-owner and removes access after revocation', async ({
  page,
}) => {
  test.skip(!mockStudio, 'Requires the dedicated Vite Studio with mock Supabase configuration.')
  await page.addInitScript(() => {
    sessionStorage.setItem('sirtrux-demo', 'on')
    localStorage.setItem(
      'sb-sirtrux-auth-test-auth-token',
      JSON.stringify({
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: '00000000-0000-0000-0000-000000000004' },
      }),
    )
  })
  let owner = false
  await page.route(backend + '/rest/v1/rpc/is_portfolio_editor', (route) =>
    route.fulfill({ json: owner, headers: { 'access-control-allow-origin': '*' } }),
  )
  await page.goto(mockStudio + '/projects/new')
  await expect(page.getByRole('heading', { name: 'Owner access required' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'New project' })).toHaveCount(0)
  owner = true
  await page.reload()
  await expect(page.getByRole('heading', { name: 'New project' })).toBeVisible()
  owner = false
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByRole('heading', { name: 'Owner access required' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'New project' })).toHaveCount(0)
})

test('production build without Supabase configuration fails closed', async ({ page }) => {
  test.skip(
    !productionStudio,
    'Requires the Vite preview of the Studio build with no Supabase configuration.',
  )
  await page.addInitScript(() => sessionStorage.setItem('sirtrux-demo', 'on'))
  await page.goto(productionStudio + '/projects/new')
  await expect(page.getByRole('alert')).toContainText('Studio authentication is unavailable')
  await expect(page.getByRole('heading', { name: 'New project' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open local Studio' })).toHaveCount(0)
})

test('an invalid OAuth callback returns to the owner sign-in screen', async ({ page }) => {
  test.skip(!mockStudio, 'Requires the dedicated Vite Studio with mock Supabase configuration.')
  await page.goto(mockStudio + '/auth/callback?error=access_denied')
  await expect(page.getByRole('alert')).toContainText('Google sign-in could not be completed')
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Engineering publishing' })).toHaveCount(0)
})

test('an expired session with a rejected refresh stays outside the owner workspace', async ({
  page,
}) => {
  test.skip(!mockStudio, 'Requires the dedicated Vite Studio with mock Supabase configuration.')
  await page.addInitScript(() => {
    localStorage.setItem(
      'sb-sirtrux-auth-test-auth-token',
      JSON.stringify({
        access_token: 'expired-test-token',
        refresh_token: 'expired-test-refresh',
        expires_at: Math.floor(Date.now() / 1000) - 600,
        user: { id: '00000000-0000-0000-0000-000000000004' },
      }),
    )
  })
  await page.route(backend + '/auth/v1/token?*', (route) =>
    route.fulfill({
      status: 400,
      json: { error: 'invalid_grant', error_description: 'Test refresh rejected' },
      headers: { 'access-control-allow-origin': '*' },
    }),
  )
  const refresh = page.waitForRequest((request) => request.url().startsWith(backend + '/auth/v1/token?'))
  await page.goto(mockStudio + '/projects/new')
  expect(new URL((await refresh).url()).searchParams.get('grant_type')).toBe('refresh_token')
  await expect(page.getByRole('heading', { name: 'Owner sign in' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'New project' })).toHaveCount(0)
})
