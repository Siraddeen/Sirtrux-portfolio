import { z } from 'zod'
import { assetPattern, assetSuffixes } from './assets.ts'

export const cmsKinds = ['lab', 'benchmark', 'website', 'video', 'document'] as const
export type CmsKind = (typeof cmsKinds)[number]
export const cmsKind = z.enum(cmsKinds)
const title = z.string().trim().min(1).max(180)
const body = z.string().trim().min(1).max(40000)
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(120)
const image = z
  .string()
  .regex(assetPattern)
  .refine((name) => assetSuffixes.image.some((ext) => name.endsWith('.' + ext)))
const count = z.number().int().nonnegative().max(1e9)
const outcomes = ['successful', 'failed', 'blocked', 'skipped', 'other'] as const
export const benchmarkReport = z
  .object({
    schemaVersion: z.literal(1),
    title,
    runId: title,
    runDate: z.iso.date().optional(),
    project: slug.optional(),
    software: title.optional(),
    softwareVersion: title.optional(),
    frameworkVersion: title.optional(),
    seconds: z.number().positive().max(1e9).optional(),
    manualSeconds: z.number().positive().max(1e9).optional(),
    comparable: z.boolean().optional(),
    total: count.optional(),
    successful: count.optional(),
    failed: count.optional(),
    blocked: count.optional(),
    skipped: count.optional(),
    other: count.optional(),
    verification: z.enum(['verified', 'unverified', 'unknown']).optional(),
    hardware: body.optional(),
    environment: body.optional(),
    methodology: body,
    limitations: body.optional(),
    sourceReport: z
      .string()
      .regex(assetPattern)
      .refine((name) => name.endsWith('.pdf'))
      .optional(),
    provenance: z.enum(['recorded', 'fixture']),
  })
  .superRefine((record, context) => {
    const supplied = outcomes.filter((key) => record[key] !== undefined)
    const sum = supplied.reduce((total, key) => total + record[key]!, 0)
    if (
      record.total !== undefined &&
      (sum > record.total || (supplied.length === outcomes.length && sum !== record.total))
    ) {
      context.addIssue({
        code: 'custom',
        path: ['total'],
        message: 'Operation outcomes are inconsistent with the reported total.',
      })
    }
  })
export const cmsSchemas = {
  lab: z.object({
    title,
    slug,
    description: body,
    image: image.optional(),
    project: slug.optional(),
    order: z.number().int().min(0).max(100000),
  }),
  benchmark: benchmarkReport,
  website: z.object({
    heroTitle: title.optional(),
    heroSubtitle: title.optional(),
    heroDescription: body.optional(),
    heroImage: image.optional(),
    technologyDescription: body.optional(),
    about: body.optional(),
    contactDescription: body.optional(),
    contactEmail: z.email().optional(),
    featuredProjects: z.array(slug).max(12).optional(),
    footer: body.optional(),
    seoTitle: title.optional(),
    seoDescription: z.string().trim().min(1).max(320).optional(),
  }),
  video: z.object({
    title,
    project: slug,
    youtube: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
    description: body.optional(),
  }),
  document: z.object({
    title,
    project: slug,
    markdown: body,
    pdf: z
      .string()
      .regex(assetPattern)
      .refine((name) => name.endsWith('.pdf'))
      .optional(),
  }),
}
export type CmsValue<K extends CmsKind> = z.infer<(typeof cmsSchemas)[K]>
export const cmsActions = ['save', 'publish', 'unpublish', 'archive', 'restore'] as const
export type CmsAction = (typeof cmsActions)[number]
export type CmsRecord = {
  id: string
  kind: CmsKind
  draft: unknown
  published: unknown
  version: number
  archived: boolean
}
export type CmsEvent = {
  id: string
  recordId: string
  kind: CmsKind
  action: CmsAction
  version: number
  at: string
}
export function cmsAssetKeys(kind: CmsKind, value: unknown): string[] {
  const parsed = cmsSchemas[kind].parse(value) as Record<string, unknown>
  const keys =
    kind === 'lab'
      ? ['image']
      : kind === 'website'
        ? ['heroImage']
        : kind === 'document'
          ? ['pdf']
          : kind === 'benchmark'
            ? ['sourceReport']
            : []
  return keys.flatMap((key) => (typeof parsed[key] === 'string' ? [parsed[key]] : []))
}
export function benchmarkMetrics(item: CmsValue<'benchmark'>) {
  return {
    successRate:
      item.total && item.successful !== undefined ? (100 * item.successful) / item.total : undefined,
    speedup:
      item.comparable && item.manualSeconds && item.seconds
        ? item.manualSeconds / item.seconds
        : undefined,
  }
}
