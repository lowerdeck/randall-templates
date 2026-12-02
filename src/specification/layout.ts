import { z } from 'zod'
import { attribute } from '../Attribute'

export enum FlexBasis {
  Zero = 0,
  Auto = 'auto'
}

export enum FlexAlign {
  Start = 'start',
  Center = 'center',
  End = 'end',
  Stretch = 'stretch',
}

export enum FlexJustify {
  Start = 'start',
  Center = 'center',
  End = 'end',
  SpaceBetween = 'space-between',
}

export const sizeValue = z.union([z.number(), z.templateLiteral([z.number(), '%'])])
export type SizeValue = z.output<typeof sizeValue>

export const componentLayoutSpec = z.object({
  inset:  attribute(z.number()).optional(),
  left:   attribute(z.number()).optional(),
  right:  attribute(z.number()).optional(),
  top:    attribute(z.number()).optional(),
  bottom: attribute(z.number()).optional(),

  width:      attribute(sizeValue).optional(),
  max_width:  attribute(sizeValue).optional(),
  min_width:  attribute(sizeValue).optional(),

  height:     attribute(sizeValue).optional(),
  max_height: attribute(sizeValue).optional(),
  min_height: attribute(sizeValue).optional(),

  flex_basis:  attribute(z.enum(FlexBasis)).optional(),
  flex_grow:   attribute(z.number()).optional(),
  flex_shrink: attribute(z.number()).optional(),

  align_self: attribute(z.enum(FlexAlign)).optional(),

  padding:        attribute(z.number()).optional(),
  padding_x:      attribute(z.number()).optional(),
  padding_y:      attribute(z.number()).optional(),
  padding_left:   attribute(z.number()).optional(),
  padding_right:  attribute(z.number()).optional(),
  padding_top:    attribute(z.number()).optional(),
  padding_bottom: attribute(z.number()).optional(),

  opacity:          attribute(z.number()).optional(), // 0 - 1
  scale:            attribute(z.number()).optional(), // 0 - 1
  rotate:           attribute(z.number()).optional(), // degrees
  translate_x:      attribute(z.number()).optional(), // pixels
  translate_y:      attribute(z.number()).optional(), // pixels
  transform_origin: attribute(z.tuple([z.number(), z.number()])).optional(),

  clip: attribute(z.boolean()).optional(),
})
export type ComponentLayoutSpec = z.output<typeof componentLayoutSpec>
