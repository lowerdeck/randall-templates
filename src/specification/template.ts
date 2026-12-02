import { z } from 'zod'
import { animationsSpec } from './animations'
import { componentSpec } from './components'
import { outputsSpec } from './outputs'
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

}