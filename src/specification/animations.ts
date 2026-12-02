import { z } from 'zod'
import { attribute } from '../Attribute'
import { timingFunction } from '../animation'
import { TextUnit } from './text'

export enum AnimProperty {
  Scale = 'scale',
  Rotate = 'rotate',
  TranslateX = 'translate_x',
  TranslateY = 'translate_y',
  Opacity = 'opacity',
}

export enum StaggerOrder {
  Forward = 'forward',
  Reverse = 'reverse',
  FromCenter = 'from_center',
  Random = 'random',
}

// #region KeyframeTrack

export const stagger = z.object({
  /** The number of frames by which consecutive items' animations overlap. */
  overlap: z.number(),

  /** For a text, what is staggered. Letters by default; ignored for containers, which stagger their children. */
  unit: z.enum(TextUnit).optional(),

  order: z.enum(StaggerOrder).optional(),
})
export type Stagger = z.output<typeof stagger>

export const keyframe = z.object({
  frame: z.number(),
  value: attribute(z.number()),

  /**
   * A (string representation of the) timing function that is used to interpolate the progression from the previous
   * keyframe to this keyframe (i.e. the tween before).
   */
  timing: timingFunction,

  /**
   * Runs the tween that arrives at this keyframe for the children of a container, or the lines, words or letters of a
   * text, one after the other. Together, they fill the tween.
   */
  stagger: stagger.optional(),
})
export type Keyframe = z.output<typeof keyframe>

export const keyframeTrack = z.object({
  type:         z.literal('keyframe'),
  component_id: z.string(),
  prop:         z.enum(AnimProperty),
  keyframes:    z.array(keyframe),
})
export type KeyframeTrack = z.output<typeof keyframeTrack>

export namespace KeyframeTrack {
  export function empty(componentId: string, prop: AnimProperty): Track {
    return {
      type:         'keyframe',
      component_id: componentId,
      prop:         prop,
      keyframes:    [],
    }
  }
}

// #endregion

// #region WidgetTrack

/**
 * When a widget does one of its animations, which it offers by name depending on its props. It has no keyframes of
 * its own: the widget animates from `from` up to and including `to`.
 */
export const widgetTrack = z.object({
  type:         z.literal('widget'),
  component_id: z.string(),
  animation:    z.string(),
  from:         z.number(),
  to:           z.number(),
})
export type WidgetTrack = z.output<typeof widgetTrack>

// #endregion

export const track = z.discriminatedUnion('type', [keyframeTrack, widgetTrack])
export type Track = z.output<typeof track>


export const animationsSpec = z.object({
  tracks: z.array(track),
})
export type AnimationsSpec = z.output<typeof animationsSpec>