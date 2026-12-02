import { z } from 'zod'
import { componentLayoutSpec } from './layout'

// Kept apart from components.ts: the component specs import this, while components.ts imports them.

export enum ComponentType {
  Image = 'image',
  Video = 'video',
  Text = 'text',
  ZStack = 'zstack',
  VStack = 'vstack',
  HStack = 'hstack',
  Widget = 'widget',
}

export const componentSpecCommon = componentLayoutSpec.extend({
  id:    z.string(),
  name:  z.string(),
  style: z.record(z.string(), z.any()),

  $if: z.string().optional(),
})
export type ComponentSpecCommon = z.output<typeof componentSpecCommon>
