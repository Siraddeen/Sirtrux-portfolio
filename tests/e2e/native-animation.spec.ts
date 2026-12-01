import { expect, test, type Locator } from '@playwright/test'
import { animatedGlb } from '../fixtures/animated-glb'

async function scrub(timeline: Locator, time: number) {
  await timeline.evaluate((element: HTMLInputElement, value) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    setter?.call(element, String(value))
    element.dispatchEvent(new Event('input', { bubbles: true }))
    element.dispatchEvent(new Event('change', { bubbles: true }))
  }, time)
}

test('embedded clips render transforms and preserve time through viewport changes', async ({ page }) => {
  await page.setViewportSize({ width: 1150, height: 800 })
  await page.goto('/workspace/local-import?render=fixture')
  await page.locator('input[type=file]').setInputFiles({
    name: 'animated.glb',
    mimeType: 'model/gltf-binary',
    buffer: animatedGlb(),
  })
  const canvas = page.locator('.viewport canvas').first()
  const timeline = page.getByRole('slider', { name: 'Animation timeline' })
  const output = page.getByLabel('Animation time', { exact: true })
  const play = page.getByRole('button', { name: 'Play animation' })
  const pause = page.getByRole('button', { name: 'Pause animation' })
  await expect(play).toBeVisible()
  await expect(output).toHaveText('0.00 / 1.00 s')
  const initial = await canvas.screenshot()
  await scrub(timeline, 0.5)
  await expect(output).toHaveText('0.50 / 1.00 s')
  expect((await canvas.screenshot()).equals(initial)).toBe(false)
  await page.getByRole('combobox', { name: 'Viewports' }).selectOption('4')
  await expect(page.getByLabel('Orthographic comparison views')).toBeVisible()
  await page.getByRole('button', { name: 'Perspective', exact: true }).click()
  await expect(output).toHaveText('0.50 / 1.00 s')
  await page.getByRole('combobox', { name: 'Animation clip' }).selectOption({ label: 'Clip 2' })
  await expect(output).toHaveText('0.00 / 1.00 s')
  await page.getByRole('combobox', { name: 'Playback speed' }).selectOption('0.25')
  await play.click()
  await expect(output).not.toHaveText('0.00 / 1.00 s')
  await pause.click()
  await expect(play).toBeVisible()
  await output.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  )
  const stopped = await output.textContent()
  await expect(output).toHaveText(stopped!)
  await play.click()
  await expect(output).not.toHaveText(stopped!)
  await page.getByRole('slider', { name: 'Explosion intensity' }).focus()
  await page.keyboard.press('End')
  await expect(play).toBeVisible()
  await expect(output).toHaveText('0.00 / 1.00 s')
  await scrub(timeline, 0.75)
  await expect(page.getByRole('slider', { name: 'Explosion intensity' })).toHaveValue('0')
  await page.getByRole('checkbox', { name: 'Loop animation' }).uncheck()
  await page.getByRole('combobox', { name: 'Playback speed' }).selectOption('2')
  await play.click()
  await expect(output).toHaveText('1.00 / 1.00 s')
  await expect(play).toBeVisible()
  await page.getByRole('button', { name: 'Reset animation' }).click()
  await expect(output).toHaveText('0.00 / 1.00 s')
})

test('owner engine plays and scrubs through two distinct rendered poses', async ({ page }) => {
  const path = process.env.SIRTRUX_ENGINE_GLB
  test.skip(!path, 'Requires the owner-provided engine. This asset is outside the release.')
  await page.setViewportSize({ width: 1100, height: 800 })
  await page.goto('/workspace/local-import?render=fixture')
  await page.locator('input[type=file]').setInputFiles(path!)
  await expect(page.getByText('ArmatureAction', { exact: true })).toBeVisible()
  const canvas = page.locator('.viewport canvas').first()
  const timeline = page.getByRole('slider', { name: 'Animation timeline' })
  const output = page.getByLabel('Animation time', { exact: true })
  await expect(output).toHaveText('0.00 / 1.33 s')
  const rest = await canvas.screenshot()
  await scrub(timeline, 0.31)
  await expect(output).toHaveText('0.31 / 1.33 s')
  expect((await canvas.screenshot()).equals(rest)).toBe(false)
  await page.getByRole('combobox', { name: 'Playback speed' }).selectOption('0.5')
  await page.getByRole('button', { name: 'Play animation' }).click()
  await expect(output).not.toHaveText('0.31 / 1.33 s')
  const area = await canvas.boundingBox()
  if (!area) throw new Error('Engine viewport is unavailable')
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2)
  await page.mouse.down()
  await page.mouse.move(area.x + area.width / 2 + 70, area.y + area.height / 2 + 25, { steps: 5 })
  await page.mouse.up()
  await page.getByRole('button', { name: 'Pause animation' }).click()
  await page.getByRole('slider', { name: 'Explosion intensity' }).focus()
  await page.keyboard.press('End')
  await expect(output).toHaveText('0.00 / 1.33 s')
  await page.getByRole('button', { name: 'Play animation' }).click()
  await expect(page.getByRole('slider', { name: 'Explosion intensity' })).toHaveValue('0')
  await expect(output).not.toHaveText('0.00 / 1.33 s')
  await page.getByRole('button', { name: 'Pause animation' }).click()
  await scrub(timeline, 0.6)
  await expect(output).toHaveText('0.60 / 1.33 s')
})

test('native and engineering motion use separate controls on the same model', async ({ page }) => {
  const key = '42400000-0000-4000-8000-000000000001.glb'
  await page.route('**/__sirtrux/projects', (route) =>
    route.fulfill({
      json: [
        {
          title: 'Dual motion fixture',
          slug: 'dual-motion-fixture',
          category: 'Fixture',
          software: 'Generated test fixture',
          date: '2026-12-01',
          summary: 'Fixture',
          source: 'approved',
          assembly: true,
          motion: true,
          assets: { model: key },
          mechanism: {
            version: 1,
            space: 'parent',
            joints: [{ node: 0, type: 'revolute', axis: [0, 0, 1], min: -90, max: 90, amplitude: 70 }],
          },
        },
      ],
    }),
  )
  await page.route('**/__sirtrux/asset/' + key, (route) =>
    route.fulfill({ body: animatedGlb(1), contentType: 'model/gltf-binary' }),
  )
  await page.goto('/workspace/dual-motion-fixture')
  const source = page.getByRole('combobox', { name: 'Motion source' })
  await expect(source).toHaveValue('native')
  await expect(page.getByRole('slider', { name: 'Crank angle' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Play animation' }).click()
  await source.selectOption('manual')
  await expect(page.getByRole('slider', { name: 'Crank angle' })).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Animation timeline' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.getByRole('slider', { name: 'Crank angle' })).not.toHaveValue('42')
  await source.selectOption('native')
  await expect(page.getByRole('button', { name: 'Play animation' })).toBeVisible()
  await expect(page.getByLabel('Animation time', { exact: true })).toHaveText('0.00 / 1.00 s')
})
