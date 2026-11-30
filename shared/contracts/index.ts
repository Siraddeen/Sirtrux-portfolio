import { z } from 'zod'
import { motionSchema } from './motion.ts'
export {
  motionSchema,
  jointDefinition,
  jointAtAngle,
  type Motion,
  type JointDefinition,
} from './motion.ts'
import { assetPattern, isAssetKind, assetsSchema } from './assets.ts'
export {
  assetFields,
  assetMime,
  assetSuffixes,
  isAssetKind,
  assetPattern,
  type AssetField,
} from './assets.ts'

export const fixtures = [
  'flange',
  'fastener',
  'slider-crank',
  'knuckle',
  'shaft',
  'housing',
  'bracket',
  'hierarchy',
] as const
const assetLink = z
  .string()
  .refine((value) => /^\/(?!\/)[\w./-]+$/.test(value) || /^https:\/\//.test(value))
export const projectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    category: z.string().min(1),
    software: z.string().min(1),
    summary: z.string().min(1),
    date: z.iso.date(),
    assets: assetsSchema.optional(),
    gallery: z
      .array(
        z
          .string()
          .regex(assetPattern)
          .refine((key) => isAssetKind('image', key)),
      )
      .max(20)
      .refine((keys) => new Set(keys).size === keys.length)
      .optional(),
    lab: z.boolean().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    featured: z.boolean().default(false),
    source: z.enum(['fixture', 'approved']),
    fixture: z.enum(fixtures).optional(),
    model: assetLink.optional(),
    image: assetLink.optional(),
    drawing: assetLink.optional(),
    pdf: assetLink.optional(),
    caseStudy: z.string().optional(),
    comparison: z
      .object({
        before: assetLink,
        after: assetLink,
        beforeLabel: z.string().min(1),
        afterLabel: z.string().min(1),
      })
      .optional(),
    video: z
      .object({ id: z.string().regex(/^[A-Za-z0-9_-]{11}$/), title: z.string().min(1) })
      .optional(),
    specifications: z.record(z.string(), z.string()).optional(),
    verification: assetLink.optional(),
    assembly: z.boolean().default(false),
    mechanism: motionSchema.optional(),
    motion: z.boolean().default(false),
  })
  .superRefine((project, ctx) => {
    if (project.source === 'approved' && project.fixture)
      ctx.addIssue({ code: 'custom', message: 'Approved projects cannot use a procedural fixture.' })
    if (project.mechanism && !project.model && !project.assets?.model)
      ctx.addIssue({ code: 'custom', message: 'Imported mechanism motion requires a model.' })
    if (
      project.motion &&
      !project.mechanism &&
      !['slider-crank', 'knuckle', 'hierarchy'].includes(project.fixture ?? '')
    )
      ctx.addIssue({ code: 'custom', message: 'Motion requires a supported fixture or mechanism.' })
  })
export type Project = z.infer<typeof projectSchema>
