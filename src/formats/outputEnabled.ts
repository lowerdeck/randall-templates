import { AnimationsSpec, Phase, Still } from '../specification'

/** Whether a phase or still is output when rendering. */
export function isOutputEnabled(output: Phase | Still) {
  return output.enabled !== false
}

/**
 * Whether the animation as a whole is output. Next to phases, that's up to the template. Without phases, it is the only
 * output if there are no stills either, and isn't output next to stills.
 */
export function isFullOutputEnabled(animations: AnimationsSpec) {
  if (animations.phases.length > 0) { return animations.full ?? false }
  return (animations.stills ?? []).length === 0
}
