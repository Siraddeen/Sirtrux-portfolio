import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

test('assembly controls, clipping and projection', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/workspace/fastener-assembly')
  await expect(page.locator('.viewport canvas').first()).toBeVisible()
  await page.getByRole('button', { name: 'Hex nut', exact: true }).click()
  await expect(page.locator('.properties')).toContainText('Hex nut')
  await page.getByRole('button', { name: 'Isolate', exact: true }).click()
  await expect(page.getByRole('button', { name: 'End isolation' })).toBeVisible()
  await page.getByRole('button', { name: 'Show all' }).click()
  await page.getByRole('button', { name: 'Hide Hex nut', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Show Hex nut', exact: true })).toBeVisible()
  await page.getByRole('slider', { name: 'Explosion intensity' }).focus()
  await page.keyboard.press('End')
  await expect(page.getByText('100%', { exact: true })).toBeVisible()
  await page.getByRole('combobox', { name: 'Section plane' }).selectOption('x')
  await expect(page.getByRole('slider', { name: 'Plane offset' })).toBeVisible()
  await page.getByRole('combobox', { name: 'View', exact: true }).selectOption('front')
  await page.getByRole('button', { name: 'Perspective', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Orthographic' })).toBeVisible()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.getByText('0%', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})
test('kinematic playback advances and can pause', async ({ page }) => {
  await page.goto('/lab/slider-crank')
  const timeline = page.getByRole('slider', { name: 'Crank angle' })
  await expect(timeline).toHaveValue('42')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(timeline).not.toHaveValue('42')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await timeline.focus()
  await page.keyboard.press('Home')
  await expect(timeline).toHaveValue('0')
})
test('local import rejects missing geometry and opens a valid GLB', async ({ page }) => {
  await page.goto('/workspace/local-import')
  const input = page.locator('input[type=file]')
  await input.setInputFiles({
    name: 'broken.glb',
    mimeType: 'model/gltf-binary',
    buffer: Buffer.from('bad'),
  })
  await expect(page.getByRole('alert')).toContainText('Incomplete GLB header')
  await input.setInputFiles({
    name: 'triangle.glb',
    mimeType: 'model/gltf-binary',
    buffer: readFileSync('public/models/triangle.glb'),
  })
  await expect(page.getByRole('heading', { name: 'triangle.glb' })).toBeVisible()
  await expect(page.locator('.viewport canvas').first()).toBeVisible()
  await page.getByRole('button', { name: 'Close local model' }).click()
  await expect(page.getByRole('heading', { name: 'Open or drop a model' })).toBeVisible()
})
