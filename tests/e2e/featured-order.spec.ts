import { expect, test } from '@playwright/test'
test('new owner-featured gearbox appears first on homepage, project grid and lab', async ({ page }) => {
  const records = [
    { slug: 'slider-crank-old', title: 'Slider-Crank', date: '2026-12-15', featured: true },
    {
      slug: 'industrial-bearing-housing',
      title: 'Pedestal bearing housing',
      date: '2026-12-24',
      featured: true,
    },
    { slug: 'planetary-5-to-1', title: 'Planetary Gearbox 5:1', date: '2026-12-23', featured: true },
    {
      slug: 'pg6-planetary-gearbox-6to1',
      title: 'PG6 Planetary Gearbox 6:1',
      date: '2026-12-29',
      featured: true,
    },
    { slug: 'not-featured', title: 'Unfeatured newer project', date: '2026-12-30', featured: false },
  ].map((p) => ({
    ...p,
    source: 'approved',
    category: 'Mechanical Assemblies',
    software: 'CATIA V5',
    summary: 'Independent study',
    assembly: true,
    lab: true,
    model: '/models/fixture.glb',
  }))
  await page.route('**/__sirtrux/projects', (r) => r.fulfill({ json: records }))
  await page.route('**/__sirtrux/cms/website', (r) =>
    r.fulfill({ json: [{ featuredProjects: records.slice(0, 3).map((p) => p.slug) }] }),
  )
  await page.goto('/')
  await expect(page.locator('#featured .folio').first()).toContainText('PG6 Planetary Gearbox 6:1')
  await expect(page.locator('#featured .folio')).toHaveCount(3)
  await page.goto('/projects')
  await expect(page.locator('.project-card').first()).toContainText('PG6 Planetary Gearbox 6:1')
  await page.getByLabel('Sort projects').selectOption('recent')
  await expect(page.locator('.project-card').first()).toContainText('Unfeatured newer project')
  await page.goto('/lab')
  await expect(page.locator('.project-card').first()).toContainText('PG6 Planetary Gearbox 6:1')
})
