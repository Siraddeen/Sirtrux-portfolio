import { expect, test } from 'vitest'
import type { Project } from '../src/data'
import { compareFeaturedProjects, selectHomepageProjects } from '../src/project-order'
const make = (
  slug: string,
  featured: boolean,
  date: string,
  source: Project['source'] = 'approved',
): Project => ({
  slug,
  title: slug,
  featured,
  date,
  source,
  category: 'Mechanical Assemblies',
  software: 'CATIA V5',
  summary: 'Study',
  assembly: true,
  motion: false,
})
const slider = make('slider-crank-old', true, '2026-12-15')
const bearing = make('pedestal-bearing-housing', true, '2026-12-24')
const oldGear = make('planetary-5-to-1', true, '2026-12-23')
const pg6 = make('pg6-planetary-gearbox-6to1', true, '2026-12-29')
const recentUnfeatured = make('not-featured', false, '2026-12-30')
const fixture = make('fixture', true, '2026-12-31', 'fixture')
const projects = [slider, bearing, oldGear, pg6, recentUnfeatured, fixture]
test('feature flag and date outrank title patterns, newer unfeatured work and fixtures', () => {
  expect([...projects].sort(compareFeaturedProjects).map((p) => p.slug)).toEqual(
    [pg6, bearing, oldGear, slider, recentUnfeatured, fixture].map((p) => p.slug),
  )
})
test('homepage includes the latest featured approval even when the curated list is stale', () => {
  expect(selectHomepageProjects(projects, [slider.slug, bearing.slug, oldGear.slug])).toEqual([
    pg6,
    bearing,
    oldGear,
  ])
})
test('curated selections fill vacant slots without duplicates or missing records', () => {
  expect(
    selectHomepageProjects([pg6, recentUnfeatured, fixture], [pg6.slug, 'missing', fixture.slug]),
  ).toEqual([pg6, fixture, recentUnfeatured])
})
test('equal calendar dates honor the repository publication-update order', () => {
  const later = make('latest-published', true, pg6.date)
  expect(selectHomepageProjects([later, pg6])).toEqual([later, pg6])
})
