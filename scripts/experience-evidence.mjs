import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
const phase = process.argv[2]
if (!['before', 'after'].includes(phase)) throw new Error('Pass before or after.')
const out = 'release/evidence/v2.2.1'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.SIRTRUX_BROWSER_CHANNEL ?? 'chromium',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const portfolio = 'http://127.0.0.1:' + (process.env.SIRTRUX_PORTFOLIO_PORT ?? 58323)
const studio = 'http://127.0.0.1:' + (process.env.SIRTRUX_STUDIO_PORT ?? 58324)
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, colorScheme: 'dark' })
  const capture = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: out + '/' + phase + '-' + name + '.png', animations: 'disabled' })
  }
  for (const [route, name] of [
    ['/', 'homepage'],
    ['/projects', 'gallery'],
    ['/projects/mechanical-flange', 'case-study'],
    ['/workspace/fastener-assembly', 'workspace'],
    ['/lab', 'lab'],
    ['/sirtrux', 'technology'],
    ['/benchmarks', 'benchmarks'],
  ]) {
    await page.goto(portfolio + route)
    await page.getByRole('heading', { level: 1 }).waitFor()
    if (name === 'workspace') await page.locator('.viewport canvas').first().waitFor()
    await capture(name)
    if (name === 'workspace') {
      await page.getByRole('button', { name: 'Hex nut', exact: true }).click()
      await capture('assembly')
      await page.getByRole('slider', { name: 'Explosion intensity' }).focus()
      await page.keyboard.press('End')
      await capture('exploded')
      if (phase === 'after') {
        await page.getByRole('combobox', { name: 'Finish', exact: true }).selectOption('Machined steel')
        await capture('metal')
        await page.getByRole('combobox', { name: 'Viewports' }).selectOption('4')
        await capture('multi-viewport')
      }
    }
  }
  await page.goto(studio)
  await page.getByRole('button', { name: 'Open local Studio' }).click()
  for (const [route, name] of [
    ['/', 'studio-dashboard'],
    ['/projects/new', 'studio-editor'],
    ['/assets', 'studio-assets'],
    ['/publication', 'studio-publication'],
  ]) {
    await page.goto(studio + route)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await capture(name)
  }
  if (phase === 'after') {
    await page.goto(studio + '/models')
    const staged = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' && response.url().includes('/__sirtrux/asset/'),
    )
    await page.getByLabel('Upload asset').setInputFiles('public/models/triangle.glb')
    const key = new URL((await staged).url()).pathname.split('/').at(-1)
    await page
      .getByRole('listitem')
      .filter({ hasText: key })
      .getByRole('button', { name: 'Inspect' })
      .click()
    await page.locator('.studio-model canvas').waitFor()
    await page.locator('.studio-model').scrollIntoViewIfNeeded()
    await capture('private-model')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  for (const [url, name] of [
    [portfolio, 'mobile-public'],
    [studio + '/projects/new', 'mobile-studio'],
  ]) {
    await page.goto(url)
    await page.getByRole('heading', { level: 1 }).waitFor()
    if ((await page.evaluate(() => document.documentElement.scrollWidth)) > 390)
      throw new Error(name + ' overflows')
    await capture(name)
  }
} finally {
  await browser.close()
}
