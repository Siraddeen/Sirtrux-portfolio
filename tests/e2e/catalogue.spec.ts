import { expect, test } from '@playwright/test'

const studio = 'http://127.0.0.1:' + (process.env.SIRTRUX_TEST_STUDIO_PORT ?? 58174)

test('owner reviews a catalogue draft and privately inspects procedural geometry', async ({
  page,
  request,
}) => {
  await page.goto(studio + '/catalogue')
  await page.getByRole('button', { name: 'Open local Studio' }).click()
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('checkbox', { name: 'Slider-crank mechanism' }) })
  await expect(card).toBeVisible()
  await expect(page.getByRole('button', { name: 'Select all available projects' })).toBeEnabled()
  const choice = card.getByRole('checkbox')
  if (await choice.isEnabled()) {
    await choice.check()
    await page.getByRole('button', { name: 'Preview selected projects' }).click()
    await expect(page.getByRole('heading', { name: 'Import preview' })).toBeVisible()
    await page.getByRole('button', { name: 'Import selected projects as drafts' }).click()
  }
  await expect(card.getByText('Draft exists')).toBeVisible()
  const publicRecords = await (await request.get('/__sirtrux/projects')).json()
  expect(publicRecords.some((project: { slug: string }) => project.slug === 'slider-crank')).toBe(false)
  await card.getByRole('link', { name: 'Open imported draft' }).click()
  await page.getByRole('button', { name: 'Preview project' }).click()
  await page.getByRole('button', { name: 'Inspect procedural model' }).click()
  await expect(page.locator('.studio-model canvas')).toBeVisible()
})
