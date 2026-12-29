import { test, expect, type Locator } from '@playwright/test'
import { readFile } from 'node:fs/promises'
async function download(button: Locator) {
  const pending = button.page().waitForEvent('download')
  await button.click()
  const file = await pending
  return readFile(await file.path(), 'utf8')
}
test('direct planning ranges, local scope and independent checklist', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.locator('.rates')).toContainText('3–10 days')
  await expect(page.locator('.market')).toContainText('10 days')
  await page.getByLabel('Number of parts').fill('-1')
  await expect(page.getByText('Save brief')).toBeDisabled()
  await page.getByLabel('Number of parts').fill('12')
  await page.getByLabel('Budget (USD)').selectOption('$400–$2,000+')
  await page.getByLabel('Target date').fill('2031-05-22')
  await page.getByLabel('Drawing units').selectOption('mm')
  await page.getByLabel('Critical tolerances').fill('±0.05 mm')
  await page.getByLabel('Complexity').selectOption('Related parts or batch')
  await page.getByLabel('What do you need?').selectOption('Model and drawing')
  const body = await download(page.getByText('Save brief'))
  for (const value of [
    'Quantity: 12',
    '$400–$2,000+',
    '2031-05-22',
    'Units: mm',
    '±0.05 mm',
    'Related parts or batch',
    'Model and drawing',
  ])
    expect(body).toContain(value)
  const href = await page.getByText('Open email draft').getAttribute('href')
  expect(new URL(href!).searchParams.get('body')).toBe(body)
  await page.locator('.handoff input').first().check()
  expect(await download(page.getByText(/Save checklist/))).toContain('[x] Reference')
})
test('no-WebGL reference, swap, safe URL and note export', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject() } })
  })
  await page.goto('/?private=omit#flange=160-18-8_190-24-10')
  await expect(page.locator('.plan [data-hole]')).toHaveCount(10)
  await expect(page.locator('.variant')).toContainText('+30 mm')
  await page.getByText('Swap versions').click()
  await expect(page.locator('.plan [data-hole]')).toHaveCount(8)
  await page.getByText('Set reference').click()
  await page.getByLabel('Bolt holes').press('End')
  await page.getByLabel(/Review note/).fill('note for file only')
  await page.getByText('Copy demo link').click()
  const link = await page.getByLabel('Demo link', { exact: true }).inputValue()
  expect(link).toBe(new URL(page.url()).origin + '/#flange=160-18-8_160-18-12')
  expect(await download(page.getByText(/Save comparison/))).toContain('note for file only')
  await page.goto(link)
  await expect(page.locator('.plan [data-hole]')).toHaveCount(12)
  await expect(page.getByLabel(/Review note/)).toHaveValue('')
})
test('fixture summary includes observed geometry and excludes native results', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 810 })
  await page.goto('/projects/mechanical-flange')
  await page.getByText('Run mesh check').click()
  await expect(page.locator('.mesh-check')).toContainText('-1.30')
  const body = await download(page.getByText('Save evidence summary'))
  expect(body).toContain('12.00 | 10.70 | -1.30')
  expect(body).not.toContain('47.44')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.locator('.dossier a[href="#technical-report"]').click()
  await expect(page.locator('#technical-report')).toHaveAttribute('open', '')
})
test('public native summary preserves provenance and scope', async ({ page }) => {
  await page.goto('/')
  const body = await download(page.locator('.native-study button'))
  for (const value of [
    '37/37',
    '47.44 s',
    'CAD execution only',
    '1,758,367.778 mm³',
    '250 × 120 × 168 mm',
    'certification',
    'https://sirtrux-design.siraddeen.in/projects/industrial-bearing-housing',
  ])
    expect(body).toContain(value)
  await page.goto('/projects/bearing-housing')
  await expect(page.locator('.dossier')).not.toContainText('47.44')
})
