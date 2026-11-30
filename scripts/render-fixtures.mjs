import { mkdirSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { chromium } from '@playwright/test'

const paths = {
  flange: 'mechanical-flange',
  fastener: 'fastener-assembly',
  'fastener-exploded': 'fastener-assembly',
  'slider-crank': 'slider-crank',
  knuckle: 'knuckle-joint',
  shaft: 'stepped-shaft',
  housing: 'bearing-housing',
  bracket: 'mounting-bracket',
  hierarchy: 'mechanism-platform',
}
const temp = 'public/renders/capture.png'
mkdirSync('public/renders', { recursive: true })
const browser = await chromium.launch({
  channel: process.env.SIRTRUX_BROWSER_CHANNEL ?? 'chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1320, height: 850 },
    colorScheme: 'dark',
    deviceScaleFactor: 1,
  })
  for (const [fixture, slug] of Object.entries(paths)) {
    await page.goto('http://127.0.0.1:5173/workspace/' + slug + '?render=fixture')
    const canvas = page.locator('.viewport canvas').first()
    await canvas.waitFor({ timeout: 15000 })
    if (fixture === 'fastener-exploded') {
      await page.getByRole('slider', { name: 'Explosion intensity' }).focus()
      await page.keyboard.press('End')
    }
    await canvas.scrollIntoViewIfNeeded()
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    await canvas.screenshot({ path: temp })
    const result = spawnSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-i',
        temp,
        '-vf',
        'crop=iw:trunc(iw/1.83/2)*2:0:(ih-oh)/2,scale=900:-2',
        '-c:v',
        'libwebp',
        '-quality',
        '87',
        'public/renders/' + fixture + '.webp',
      ],
      { stdio: 'inherit' },
    )
    if (result.error || result.status !== 0)
      throw result.error ?? new Error('Failed to generate ' + fixture)
    console.log('Rendered ' + fixture)
  }
} finally {
  await browser.close()
  rmSync(temp, { force: true })
}
