import { readFileSync, existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { projectSchema } from '@sirtrux/contracts'
import catalogue from '../shared/catalogue.json'

test('the reviewed catalogue has nine stable slugs and matches the server seed', () => {
  const expected = [
    'slider-crank',
    'mechanical-flange',
    'fastener-assembly',
    'knuckle-joint',
    'stepped-shaft',
    'bearing-housing',
    'mounting-bracket',
    'mechanism-platform',
    'flange-drawing',
  ]
  expect(catalogue.map(({ slug }) => slug)).toEqual(expected)
  expect(projectSchema.array().parse(catalogue)).toEqual(catalogue)
  const sql = readFileSync('supabase/migrations/20261201163000_catalogue.sql', 'utf8')
  expect(JSON.parse(sql.split('$catalogue$')[1])).toEqual(catalogue)
  for (const project of catalogue) {
    expect(project.source).toBe('fixture')
    expect(project.software).toBe('Procedural fixture')
    for (const path of [
      project.drawing,
      project.pdf,
      project.comparison?.before,
      project.comparison?.after,
      '/renders/' + (project.fixture ?? 'flange') + '.webp',
    ].filter(Boolean)) {
      expect(path).toMatch(/^\/(drawings|renders)\/[\w.-]+$/)
      expect(existsSync('public' + path)).toBe(true)
    }
  }
  expect(projectSchema.safeParse({ ...catalogue[0], fixture: 'unknown' }).success).toBe(false)
})
