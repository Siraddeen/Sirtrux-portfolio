import { describe, expect, it } from 'vitest'
import { benchmarkReport, benchmarkMetrics, cmsSchemas } from '@sirtrux/contracts/cms'
const report = {
  schemaVersion: 1,
  title: 'Local fixture',
  runId: 'fixture-001',
  provenance: 'fixture',
  methodology: 'Fixture methodology',
}
describe('CMS contracts', () => {
  it('preserves unknown metrics and requires positive comparable timings for speedup', () => {
    const unknown = benchmarkReport.parse(report)
    expect(benchmarkMetrics(unknown)).toEqual({ successRate: undefined, speedup: undefined })
    expect(
      benchmarkMetrics(
        benchmarkReport.parse({
          ...report,
          seconds: 10,
          manualSeconds: 50,
          comparable: true,
          total: 4,
          successful: 3,
        }),
      ),
    ).toEqual({ successRate: 75, speedup: 5 })
    expect(benchmarkReport.safeParse({ ...report, seconds: 0 }).success).toBe(false)
  })
  it('rejects inconsistent operation counts and malformed website contacts', () => {
    expect(benchmarkReport.safeParse({ ...report, total: 2, successful: 3 }).success).toBe(false)
    expect(
      benchmarkReport.safeParse({
        ...report,
        total: 4,
        successful: 1,
        failed: 1,
        blocked: 0,
        skipped: 0,
        other: 0,
      }).success,
    ).toBe(false)
    expect(cmsSchemas.website.safeParse({ contactEmail: 'javascript:alert(1)' }).success).toBe(false)
  })
})
