import { expect, test } from '@playwright/test'

test('PDF page can render and advance', async ({ page }) => {
  await page.goto('/projects/mechanical-flange')
  await expect(page.getByText('Page 1 / 2')).toBeVisible()
  const canvas = page.getByLabel('PDF document page')
  await expect
    .poll(() =>
      canvas.evaluate((element: HTMLCanvasElement) => {
        const colors = element.getContext('2d')!.getImageData(0, 0, element.width, element.height).data
        return colors.some((value, index) => index % 4 === 3 && value > 0)
      }),
    )
    .toBe(true)
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByText('Page 2 / 2')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute(
    'href',
    '/drawings/flange.pdf',
  )
})
test('technology demo embeds on demand', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ body: 'YouTube fixture' }),
  )
  await page.goto('/sirtrux')
  const frame = page.locator('iframe')
  await expect(frame).toHaveCount(0)
  await page.getByRole('button', { name: 'Load demonstration' }).click()
  await expect(frame).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/2L0VpPQgbIE/)
})
