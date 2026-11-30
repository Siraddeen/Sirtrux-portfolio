import { z } from 'zod'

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
    motion: z.boolean().default(false),
  })
  .superRefine((project, ctx) => {
    if (project.source === 'approved' && project.fixture)
      ctx.addIssue({ code: 'custom', message: 'Approved projects cannot use a procedural fixture.' })
    if (project.motion && !['slider-crank', 'knuckle', 'hierarchy'].includes(project.fixture ?? ''))
      ctx.addIssue({ code: 'custom', message: 'Motion requires a supported fixture.' })
  })
export type Project = z.infer<typeof projectSchema>
const base = { date: '2026-11-30', source: 'fixture' as const, software: 'Procedural fixture' }
export const localProjects: Project[] = projectSchema.array().parse([
  {
    ...base,
    slug: 'slider-crank',
    title: 'Slider-crank mechanism',
    category: 'Mechanical Mechanisms',
    fixture: 'slider-crank',
    featured: true,
    assembly: true,
    motion: true,
    summary:
      'Explore how a rotating crank drives a reciprocating piston through a fixed-length connecting rod.',
    specifications: { 'Crank radius': '34 mm', 'Rod length': '94 mm', 'Piston stroke': '68 mm' },
  },
  {
    ...base,
    slug: 'mechanical-flange',
    title: 'Mechanical flange',
    category: 'Mechanical Components',
    fixture: 'flange',
    featured: true,
    drawing: '/drawings/flange.svg',
    pdf: '/drawings/flange.pdf',
    caseStudy:
      '### Modeling approach\n\nThe fixture uses an extruded annulus and equally spaced bolt holes. Compare the front-view drawing with the mesh workspace to inspect the overall diameter, bore, and pitch circle.\n\n### Limitations\n\nDimensions describe the procedural fixture. Tolerances and material are unspecified.',
    summary: 'Inspect a flanged coupling with a central bore and a six-hole bolt pattern.',
    specifications: { 'Outside diameter': '144 mm', 'Bore diameter': '48 mm', 'Bolt circle': '110 mm' },
  },
  {
    ...base,
    slug: 'fastener-assembly',
    title: 'Nut, bolt & washer',
    category: 'Mechanical Assemblies',
    fixture: 'fastener',
    comparison: {
      before: '/renders/fastener.webp',
      after: '/renders/fastener-exploded.webp',
      beforeLabel: 'Assembled fixture',
      afterLabel: 'Exploded fixture',
    },
    featured: true,
    assembly: true,
    summary:
      'Separate the individual parts of a bolted connection and inspect their placement on the fastener axis.',
  },
  {
    ...base,
    slug: 'knuckle-joint',
    title: 'Knuckle joint',
    category: 'Mechanical Assemblies',
    fixture: 'knuckle',
    assembly: true,
    motion: true,
    summary: 'Articulate a pin-constrained link between its configured angular limits.',
  },
  {
    ...base,
    slug: 'stepped-shaft',
    title: 'Stepped shaft',
    category: '3D Modeling',
    fixture: 'shaft',
    summary: 'Inspect concentric shaft shoulders and diameter transitions.',
  },
  {
    ...base,
    slug: 'bearing-housing',
    title: 'Bearing housing',
    category: '3D Modeling',
    fixture: 'housing',
    summary: 'Inspect a mounting base and the bore of a bearing support.',
  },
  {
    ...base,
    slug: 'mounting-bracket',
    title: 'Mounting bracket',
    category: 'Image-to-CAD',
    fixture: 'bracket',
    summary: 'Explore a simplified bracket placeholder for the image-to-CAD case study.',
  },
  {
    ...base,
    slug: 'mechanism-platform',
    title: 'Mechanisms platform',
    category: 'Engineering Experiments',
    fixture: 'hierarchy',
    assembly: true,
    motion: true,
    summary: 'Inspect separate linkage modules and repeated components in a nested assembly.',
  },
  {
    ...base,
    slug: 'flange-drawing',
    title: 'Flange engineering drawing',
    category: '2D Drafting',
    drawing: '/drawings/flange.svg',
    pdf: '/drawings/flange.pdf',
    summary: 'Read the front view of the procedural flange with dimension callouts and a bolt circle.',
  },
])
export const profile = {
  website: 'https://siraddeen.in/',
  portfolio: 'https://portfolio.siraddeen.in/',
  github: 'https://github.com/Siraddeen',
  linkedin: 'https://www.linkedin.com/in/siraddeen',
  email: 'siraddeen15@gmail.com',
  video: '2L0VpPQgbIE',
}
export const hasModel = (p: Project) => Boolean(p.fixture || p.model)
