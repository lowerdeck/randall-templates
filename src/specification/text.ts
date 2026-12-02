import { z } from 'zod'
import { ComponentType, componentSpecCommon } from './common'

export enum TextUnit {
  Block = 'block',
  Line = 'line',
  Word = 'word',
  Letter = 'letter',
}

export enum TextTransform {
  None = 'none',
  Uppercase = 'uppercase',
  Lowercase = 'lowercase',
  Capitalize = 'capitalize',
}

export const textSpec = componentSpecCommon.extend({
  $type: z.literal(ComponentType.Text),
  text:  z.string().nullable(),
})
export type TextSpec = z.output<typeof textSpec>
