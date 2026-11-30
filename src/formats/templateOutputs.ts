import { AnimationsSpec, Phase, Still } from '../specification'
import { isAnimated } from './isAnimated'
import { OutputFormat } from './OutputFormat'
import { isFullOutputEnabled, isOutputEnabled } from './outputEnabled'

/**
 * What a template outputs: a video per phase, in the phase's own format or the video format, and an image per still, in
 * its own format or the image format. Each output says whether it's enabled. Without phases, the template as a whole is
 * an image, unless animated.
 */
export function templateOutputs(animations: AnimationsSpec, defaults: OutputDefaults): TemplateOutputs {
  const stills = (animations.stills ?? []).map(still => ({
    still,
    format:  stillFormat(still) ?? defaults.image,
    enabled: isOutputEnabled(still),
  }))
  const full = isFullOutputEnabled(animations)

  const phases = animations.phases.map(phase => ({
    phase,
    format:  phaseFormat(phase) ?? defaults.video,
    enabled: isOutputEnabled(phase),
  }))
  const main = phases.length > 0 || isAnimated(animations) ? defaults.video : defaults.image
  return {main, full, phases, stills}
}

/** The phase's own format, ignoring one that's not a video format. */
export function phaseFormat(phase: Phase): OutputFormat | null {
  const format = phase.format == null ? null : OutputFormat.tryParse(phase.format)
  return format?.isVideo ? format : null
}

/** The still's own format, ignoring one that's not an image format. */
export function stillFormat(still: Still): OutputFormat | null {
  const format = still.format == null ? null : OutputFormat.tryParse(still.format)
  return format?.isImage ? format : null
}

export interface OutputDefaults {
  image: OutputFormat
  video: OutputFormat
}

export interface TemplateOutputs {
  /** The format of the template as a whole: the full video next to phases or if animated, or else an image. */
  main:   OutputFormat
  /** Whether the template as a whole is output. */
  full:   boolean
  phases: Array<{phase: Phase, format: OutputFormat, enabled: boolean}>
  stills: Array<{still: Still, format: OutputFormat, enabled: boolean}>
}
