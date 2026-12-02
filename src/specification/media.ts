import { z } from 'zod'
import { TemplateMedia } from '../media'
import { ComponentType, componentSpecCommon } from './common'
// Circular with components.ts: only use `componentSpec` lazily, and don't import this file before components.ts.
import { ComponentChildren, componentSpec } from './components'

export enum ResizeMode {
  Cover = 'cover',
  Contain = 'contain',
  Stretch = 'stretch'
}

export enum ContentPlacement {
  Center = 'center',
  Top = 'top',
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right',
}

const templateMedia = z.custom<TemplateMedia>(TemplateMedia.is)
const offset = z.tuple([z.number(), z.number()])

export const imageSpec = z.object({
  ...componentSpecCommon.shape,
  get children(): ComponentChildren { return z.array(componentSpec.nullable()) },

  $type:        z.literal(ComponentType.Image),
  image:        z.union([templateMedia, z.string()]).nullable(),
  aspect_ratio: z.number().optional(),
  resize_mode:  z.enum(ResizeMode).optional(),

  // These are only for resize_mode 'cover'.
  image_placement: z.enum(ContentPlacement).optional(),
  image_offset:    offset.optional(),
})
export type ImageSpec = z.output<typeof imageSpec>

export const videoSpec = z.object({
  ...componentSpecCommon.shape,
  get children(): ComponentChildren { return z.array(componentSpec.nullable()) },

  $type:        z.literal(ComponentType.Video),
  video:        z.union([templateMedia, z.string()]).nullable(),
  aspect_ratio: z.number().optional(),
  resize_mode:  z.enum(ResizeMode).optional(),

  // These are only for resize_mode 'cover'.
  video_placement: z.enum(ContentPlacement).optional(),
  video_offset:    offset.optional(),

  // Optionally the start and end times for the video if it needs to be trimmed.
  trim_start: z.number().optional(),
  trim_end:   z.number().optional(),
})
export type VideoSpec = z.output<typeof videoSpec>
