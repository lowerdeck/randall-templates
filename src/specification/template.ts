import { z } from 'zod'
import { OutputKind } from '../outputs'
import { validateTemplate } from '../validation/index'
import { animationsSpec } from './animations'
import { componentSpec } from './components'
import { DEFAULT_OUTPUT_NAME, FULL_OUTPUT_NAME, outputsSpec, PhaseVariant, ResolvedOutput } from './outputs'
import { paramsSpec } from './params'

export const templateSpec = z.object({
  width:  z.number(),
  height: z.number(),
  fps:    z.number(),

  params:     paramsSpec,
  components: z.array(componentSpec),
  animations: animationsSpec,
  outputs:    outputsSpec,
})
export type TemplateSpec = z.output<typeof templateSpec>

export namespace TemplateSpec {

  // #region Animations

  /**
   * Heuristically determines whether the template is animated. A template is animated if
   * it has more than one keyframe.
   */
  export function isAnimated(spec: TemplateSpec) {
    const kf = keyframes(spec)
    return kf.length >= 2
  }

  /**
   * Extracts all significant keyframes from the spec. If the spec does not contain anything
   * with keyframes (outputs, tracks) then the resulting array will at least contain `0`.
   */
  export function keyframes(spec: TemplateSpec) {
    const keyframes = new Set<number>()

    for (const output of spec.outputs.named) {
      if (output.type === 'still') {
        keyframes.add(output.frame)
      } else {
        keyframes.add(output.from)
        keyframes.add(output.to)
      }
    }
    
    for (const track of spec.animations.tracks) {
      if (track.type === 'widget') {
        keyframes.add(track.from)
        keyframes.add(track.to)
      } else for (const frame of track.keyframes) {
        keyframes.add(frame.frame)
      }
    }

    // Add a default keyframe at 0 for templates without any outputs or tracks.
    if (keyframes.size === 0) {
      keyframes.add(0)
    }

    return Array.from(keyframes)
  }

  // #endregion

  // #region Outputs

  // The renderer outputs each phase and still in the format given here, and anything else in the main format. The
  // outputs come from the template's own animations, as the full animation added as a phase would count as one.
  export function resolveOutputs(spec: TemplateSpec, onlyEnabled: boolean = true): ResolvedOutput[] {
    const outputs: ResolvedOutput[] = []
    const animated = isAnimated(spec)

    const formatOrDefault = (format: string | undefined, kind: OutputKind) => {
      if (format != null) { return format }
      return kind === 'video' ? spec.outputs.default_video_format : spec.outputs.default_image_format
    }

    const addFullVideoOutput = (outputs: ResolvedOutput[]) => {
      // Add a 'full' phase that spans all the keyframes.
      outputs.push({
        type:    'phase',
        name:    FULL_OUTPUT_NAME,
        default: false,
        variant: PhaseVariant.Full,
        format:  formatOrDefault(spec.outputs.full?.format, 'video'),
        from:    Math.min(...keyframes),
        to:      Math.max(...keyframes),
        enabled: true,
      })
    }


    const addDefaultVideoOutput = (outputs: ResolvedOutput[]) => {
      outputs.push({
        type:    'phase',
        name:    DEFAULT_OUTPUT_NAME,
        default: true,
        variant: PhaseVariant.Full,
        format:  formatOrDefault(undefined, 'video'),
        from:    Math.min(...keyframes),
        to:      Math.max(...keyframes),
        enabled: true,
      })
    }

    const addDefaultStillOutput = (outputs: ResolvedOutput[]) => {
      outputs.push({
        type:    'still',
        name:    DEFAULT_OUTPUT_NAME,
        default: true,
        frame:   keyframes[0],
        format:  formatOrDefault(undefined, 'image'),
        enabled: true,
      })
    }

    const keyframes = TemplateSpec.keyframes(spec)
    if (animated && spec.outputs.full != null) {
      addFullVideoOutput(outputs)
    }

    for (const named of spec.outputs.named) {
      outputs.push({
        ...named,
        default: false,
        format:  formatOrDefault(named.format, named.type === 'still' ? 'image' : 'video'),
      })
    }

    const enabled = onlyEnabled ? outputs.filter(it => it.enabled) : outputs
    if (enabled.length === 0) {
      if (animated) {
        addDefaultVideoOutput(enabled)
      } else {
        addDefaultStillOutput(enabled)
      }
    }

    return enabled
  }

  export function resolveOutput(spec: TemplateSpec, name: string) {
    const output = spec.outputs.named.find(it => it.name === name)
    if (output == null) { return null }

    const defaultFormat = () => {
      return output.type === 'phase'
        ? spec.outputs.default_video_format
        : spec.outputs.default_image_format
    }

    return {
      ...output,
      default: false,
      format:  output.format ?? defaultFormat(),
    }
  }

  // #endregion

  // #region Validation

  export function validatePublished(spec: TemplateSpec): z.core.$ZodIssue[] {
    return validateTemplate(spec)
  }

  // #endregion

}