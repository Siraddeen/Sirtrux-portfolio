import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const origin = 'http://127.0.0.1:' + (process.env.SIRTRUX_PORTFOLIO_PORT ?? 58623)
const root = origin + '/design-references/v2.3/concepts/direction-d/'
const output = 'release/evidence/v2.3/concepts/direction-d/'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.SIRTRUX_BROWSER_CHANNEL ?? 'chromium',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  async function open(file) {
    await page.goto(root + file)
    await page.locator('[data-ready=true] canvas').waitFor({ timeout: 15000 })
    await page.evaluate(() => document.fonts.ready)
  }
  for (const [name, file] of [
    ['homepage', 'index.html'],
    ['workbench', 'workbench.html'],
    ['case-study', 'project.html'],
  ]) {
    await open(file)
    if (name === 'workbench') {
      await page.getByRole('button', { name: 'Hex nut', exact: true }).click()
      assert.equal(await page.getByRole('status').textContent(), 'Hex nut')
      const mode = page.getByRole('button', { name: 'Presentation' })
      await mode.click()
      assert.equal(
        await page.getByRole('button', { name: 'Inspection' }).getAttribute('aria-pressed'),
        'true',
      )
      await page.getByRole('button', { name: 'Inspection' }).click()
      await page.getByLabel('Finish').selectOption('steel')
      const slider = page.getByRole('slider', { name: 'Explosion' })
      await slider.focus()
      await page.keyboard.press('End')
      assert.equal(await slider.inputValue(), '100')
      await page.getByRole('button', { name: 'Measure' }).click()
      assert.match(await page.getByRole('status').textContent(), /two points/)
      await page.getByRole('button', { name: 'Measure' }).click()
    }
    await page.screenshot({ path: output + name + '-desktop.png', fullPage: true })
  }
  await page.setViewportSize({ width: 1200, height: 760 })
  for (const [name, query] of [
    ['before-assembled', 'lighting=baseline&explode=0&finish=original'],
    ['after-assembled-original', 'explode=0&finish=original'],
    ['before-exploded', 'lighting=baseline&explode=100&finish=original'],
    ['after-exploded-original', 'explode=100&finish=original'],
    ['after-exploded-steel', 'explode=100&finish=steel'],
  ]) {
    await open('proof.html?' + query)
    await page.screenshot({ path: output + name + '.png' })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  for (const [name, file] of [
    ['homepage', 'index.html'],
    ['workbench', 'workbench.html'],
    ['case-study', 'project.html'],
  ]) {
    await open(file)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
    await page.screenshot({ path: output + name + '-mobile.png', fullPage: true })
  }
  assert.deepEqual(errors, [])
  console.log('11 screenshots captured. Controls, mobile sizing and browser errors checked.')
} finally {
  await browser.close()
}
