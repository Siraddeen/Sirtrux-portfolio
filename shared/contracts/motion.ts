import { z } from 'zod'

const vector = z.tuple([z.number(), z.number(), z.number()])
const positiveAxis = vector.refine(
  (value) => Math.hypot(...value) > 1e-8,
  'Axis must have nonzero length.',
)
export const jointDefinition = z
  .object({
    node: z.number().int().nonnegative(),
    parent: z.number().int().nonnegative().optional(),
    type: z.enum(['fixed', 'revolute', 'prismatic']),
    axis: positiveAxis,
    pivot: vector.default([0, 0, 0]),
    min: z.number(),
    max: z.number(),
    initial: z.number().default(0),
    amplitude: z.number().nonnegative().default(0),
    phase: z.number().default(0),
  })
  .refine(
    (j) => j.min <= j.initial && j.initial <= j.max,
    'Initial pose must be within the joint limits.',
  )
export const motionSchema = z
  .object({
    version: z.literal(1),
    space: z.literal('parent'),
    joints: z.array(jointDefinition).min(1).max(40),
  })
  .refine(
    (m) => new Set(m.joints.map((j) => j.node)).size === m.joints.length,
    'Each node can have one joint.',
  )
export type Motion = z.infer<typeof motionSchema>
export type JointDefinition = z.infer<typeof jointDefinition>
export function jointAtAngle(joint: JointDefinition, angle: number) {
  if (joint.type === 'fixed') return joint.initial
  const swing = joint.amplitude * Math.sin(((angle + joint.phase) * Math.PI) / 180)
  return Math.min(joint.max, Math.max(joint.min, joint.initial + swing))
}
