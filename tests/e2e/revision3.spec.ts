import { expect, test } from '@playwright/test'

test('storage restrictions leave navigation and theme usable', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    }),
  )
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/about')
  await expect(page.getByRole('heading', { name: 'R. Siraddeen' })).toBeVisible()
  await page.getByRole('button', { name: /Switch theme/ }).click()
  const toggle = page.getByRole('button', { name: 'Open menu' })
  await toggle.click()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await toggle.press('Enter')
  await page.getByRole('navigation').getByText('Projects', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Engineering projects' })).toBeVisible()
  await page.mouse.wheel(0, 1400)
  await page.goBack()
  await expect(page).toHaveURL(/\/about$/)
  await page.goForward()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(toggle).toBeVisible()
})
test('failed page download keeps navigation and retries the same address', async ({ page }) => {
  await page.route('**/src/gallery.tsx*', (r) => r.abort(), { times: 1 })
  await page.goto('/projects?q=flange')
  await expect(page.getByRole('navigation')).toBeVisible()
  await page.getByText('Reload this page').click()
  await expect(page.getByLabel('Search projects')).toHaveValue('flange')
  await page.goto('/unauthorized')
  await page.getByRole('link', { name: 'Browse projects' }).click()
  await expect(page.getByRole('heading', { name: 'Engineering projects' })).toBeVisible()
})
