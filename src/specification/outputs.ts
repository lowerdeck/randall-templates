import { z } from 'zod'
import { outputFormat } from '../outputs'

export enum PhaseVariant {
  BuildIn = 'build-in',
  Stable = 'stable',
  Transition = 'transition',
  BuildOut = 'build-out',
  Full = 'full',
}

export const outputCommon = z.object({
  /** The name of the output. */
  name: z.string(),

  /** Is this output enabled in the template? */
  enabled: z.boolean(),
})
export type OutputCommon = z.output<typeof outputCommon>

export const phase = z.object({
  type:    z.literal('phase'),
  variant: z.enum(PhaseVariant),
  from:    z.number(),
  to:      z.number(),
  format:  outputFormat('video').optional(),
}).extend(outputCommon.shape)
export type Phase = z.output<typeof phase>

export const still = z.object({
  type:   z.literal('still'),
  frame:  z.number(),
  format: outputFormat('image').optional(),
}).extend(outputCommon.shape)
export type Still = z.output<typeof still>

export const fullOutput = z.object({
  format: outputFormat('video').optional(),
})

export const namedOutput = z.discriminatedUnion('type', [phase, still])
export type NamedOutput = z.output<typeof namedOutput>

/**
 * Resolved outputs have their format resolved to fall back to a default, and they have an additional flag to
 * indicate whether this is a "full" output. Cuez for instance handles the naming of these differently.
 */
export type ResolvedOutput = _resolvedOutput<Phase> | _resolvedOutput<Still>
type _resolvedOutput<O> = Omit<O, 'name' | 'format'> & {
  name: string
  format: string
  default: boolean
}

export const outputsSpec = z.object({
  full:  fullOutput.nullable(),
  named: z.array(namedOutput),

  default_image_format: outputFormat('image'),
  default_video_format: outputFormat('video'),
})
export type OutputsSpec = z.output<typeof outputsSpec>