import { expect, test } from '@playwright/test'

test('surface picking gives a distance and supports unit conversion', async ({ page }) => {
  await page.goto('/workspace/mechanical-flange')
  await page.getByRole('combobox', { name: 'View', exact: true }).selectOption('front')
  await page.getByRole('button', { name: 'Measure', exact: true }).click()
  const canvas = page.locator('.viewport canvas').first()
  const bounds = (await canvas.boundingBox())!
  const middle = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
  await page.mouse.click(middle.x - 115, middle.y - 15)
  await page.mouse.click(middle.x + 115, middle.y - 15)
  const measurement = page.getByRole('status').filter({ hasText: 'approximate mesh distance' })
  await expect(measurement).toContainText(/\d mm/)
  await page.getByRole('combobox', { name: 'Units' }).selectOption('cm')
  await expect(measurement).toContainText(/\d cm/)
  await page.getByRole('button', { name: 'Clear points' }).click()
  await expect(page.getByText('Choose two points on visible mesh surfaces.')).toBeVisible()
})

test('comparison switches between overlay and side-by-side images', async ({ page }) => {
  await page.goto('/projects/fastener-assembly')
  const control = page.getByRole('slider', { name: 'Comparison position' })
  await control.focus()
  await page.keyboard.press('Home')
  await expect(control).toHaveValue('0')
  await page.getByRole('button', { name: 'Image overlay' }).click()
  await expect(page.getByRole('button', { name: 'Side by side' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('img', { name: 'Exploded fixture' })).toBeVisible()
})
