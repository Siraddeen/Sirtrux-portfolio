import { z } from 'zod'

export const crankRadius = 34
export const rodLength = 94
export const knuckleLimit = 35
export const sliderStroke = 2 * crankRadius
export function sliderPose(angle: number) {
  const x = crankRadius * Math.cos(angle)
  const y = crankRadius * Math.sin(angle)
  return { x, y, piston: x + Math.sqrt(rodLength ** 2 - y ** 2) }
}
export function advanceAngle(angle: number, rpm: number, seconds: number) {
  return (angle + rpm * 6 * seconds) % 360
}
export const jointSchema = z
  .object({
    type: z.enum(['fixed', 'revolute', 'prismatic']),
    axis: z.tuple([z.number(), z.number(), z.number()]).refine((axis) => Math.hypot(...axis) > 0),
    min: z.number(),
    max: z.number(),
  })
  .refine((joint) => joint.min <= joint.max)
export type Joint = z.infer<typeof jointSchema>
export function jointValue(joint: Joint, value: number) {
  return joint.type === 'fixed' ? 0 : Math.max(joint.min, Math.min(joint.max, value))
}
export const knuckleJoint = jointSchema.parse({
  type: 'revolute',
  axis: [0, 0, 1],
  min: -knuckleLimit,
  max: knuckleLimit,
})

export const assetPackageSchema = z
  .object({
    version: z.literal(1),
    units: z.literal('m'),
    up: z.literal('Y'),
    model: z.string().regex(/^[\w-]+\.(glb|gltf)$/i),
    nodes: z
      .array(
        z.object({
          id: z.string().min(1),
          nodeIndex: z.number().int().nonnegative(),
          parentId: z.string().optional(),
        }),
      )
      .default([]),
  })
  .superRefine(({ nodes }, ctx) => {
    const byId = new Map(nodes.map((node) => [node.id, node]))
    if (
      byId.size !== nodes.length ||
      new Set(nodes.map((node) => node.nodeIndex)).size !== nodes.length
    ) {
      ctx.addIssue({ code: 'custom', message: 'Node IDs and indices must be unique.' })
    }
    for (const node of nodes) {
      const visited = new Set([node.id])
      let parent = node.parentId
      while (parent) {
        if (visited.has(parent) || !byId.has(parent)) {
          ctx.addIssue({ code: 'custom', message: 'Invalid parent relationship for ' + node.id })
          break
        }
        visited.add(parent)
        parent = byId.get(parent)?.parentId
      }
    }
  })
