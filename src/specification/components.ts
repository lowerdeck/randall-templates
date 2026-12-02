import { EnumUtil, isPlainObject } from '@mosdev/ytil'
import { z } from 'zod'
import { attribute } from '../Attribute'
import { ComponentType, componentSpecCommon } from './common'
import { FlexAlign, FlexJustify } from './layout'
import { ImageSpec, imageSpec, VideoSpec, videoSpec } from './media'
import { TextSpec, textSpec } from './text'
import { WidgetSpec, widgetSpec } from './widgets'

// #region Containers

const containerSpecCommon = z.object({
  ...componentSpecCommon.shape,
  get children(): ComponentChildren { return z.array(componentSpec.nullable()) },
})
export type ContainerSpecCommon = z.output<typeof containerSpecCommon>

const stackShape = {
  align:   attribute(z.enum(FlexAlign)).optional(),
  justify: attribute(z.enum(FlexJustify)).optional(),
  gap:     attribute(z.number()).optional(),
}

const stackSpecCommon = containerSpecCommon.extend(stackShape)
export type StackSpecCommon = z.output<typeof stackSpecCommon>

export const zstackSpec = z.object({
  ...componentSpecCommon.shape,
  get children(): ComponentChildren { return z.array(componentSpec.nullable()) },

  $type: z.literal(ComponentType.ZStack),
})
export type ZStackSpec = z.output<typeof zstackSpec>

export const vstackSpec = z.object({
  ...componentSpecCommon.shape,
  ...stackShape,
  get children(): ComponentChildren { return z.array(componentSpec.nullable()) },

  $type: z.literal(ComponentType.VStack),
})
export type VStackSpec = z.output<typeof vstackSpec>

export const hstackSpec = z.object({
  ...componentSpecCommon.shape,
  ...stackShape,
  get children(): ComponentChildren { return z.array(componentSpec.nullable()) },

  $type: z.literal(ComponentType.HStack),
})
export type HStackSpec = z.output<typeof hstackSpec>

export type ContainerType =
  | ComponentType.ZStack
  | ComponentType.VStack
  | ComponentType.HStack
  | ComponentType.Image
  | ComponentType.Video

// #endregion

// #region Top level

export const componentSpec = z.discriminatedUnion('$type', [
  imageSpec,
  videoSpec,
  textSpec,
  widgetSpec,
  zstackSpec,
  vstackSpec,
  hstackSpec,
])
export type ComponentSpec = z.output<typeof componentSpec>

export const containerSpec = z.discriminatedUnion('$type', [
  zstackSpec,
  vstackSpec,
  hstackSpec,
  imageSpec,
  videoSpec,
])
export type ContainerSpec = z.output<typeof containerSpec>

export type ComponentChildren = z.ZodArray<z.ZodNullable<typeof componentSpec>>

// #endregion

export namespace ComponentSpec {

  export function is(arg: unknown): arg is ComponentSpec {
    if (!isPlainObject(arg)) { return false }
    if (!('$type' in arg)) { return false }
    if (!EnumUtil.is(ComponentType, arg.$type)) { return false }

    return true 
  }

  export function isContainer(spec: ComponentSpec): spec is ContainerSpec {
    return isContainerType(spec.$type)
  }

  export function isZStackContainer(spec: ComponentSpec): spec is ZStackSpec {
    return isZStackContainerType(spec.$type)
  }

  export function empty<C extends ComponentSpec>(type: C['$type'], id: string, name: string): C {
    switch (type) {
    case ComponentType.ZStack:
      return {$type: ComponentType.ZStack, id, name, style: {}, children: []} as ZStackSpec as C
    case ComponentType.HStack:
      return {$type: ComponentType.HStack, id, name, style: {}, children: []} as HStackSpec as C
    case ComponentType.VStack:
      return {$type: ComponentType.VStack, id, name, style: {}, children: []} as VStackSpec as C
    case ComponentType.Text:
      return {$type: ComponentType.Text, id, name, style: {}, text: null} as TextSpec as C
    case ComponentType.Image:
      return {$type: ComponentType.Image, id, name, style: {}, image: null, children: []} as ImageSpec as C
    case ComponentType.Video:
      return {$type: ComponentType.Video, id, name, style: {}, video: null, children: []} as VideoSpec as C
    case ComponentType.Widget:
      return {$type: ComponentType.Widget, id, name, style: {}, widget: '', props: {}} as WidgetSpec as C
    default:
      throw new Error(`Unknown component type: ${type}`)
    }
  }

}

export function isContainerType(type: ComponentType): type is ContainerType {
  if (type === ComponentType.ZStack) { return true }
  if (type === ComponentType.VStack) { return true }
  if (type === ComponentType.HStack) { return true }
  if (type === ComponentType.Image) { return true }
  if (type === ComponentType.Video) { return true }
  return false
}

export function isZStackContainerType(type: ComponentType): type is ComponentType.ZStack {
  if (type === ComponentType.ZStack) { return true }
  if (type === ComponentType.Image) { return true }
  if (type === ComponentType.Video) { return true }
  return false
}

export enum BlendMode {
  Normal = 'normal',
  Multiply = 'multiply',
  Screen = 'screen',
  Overlay = 'overlay',
  Darken = 'darken',
  Lighten = 'lighten',
  ColorDodge = 'color-dodge',
  ColorBurn = 'color-burn',
  HardLight = 'hard-light',
  SoftLight = 'soft-light',
  Difference = 'difference',
  Exclusion = 'exclusion',
  Hue = 'hue',
  Saturation = 'saturation',
  Color = 'color',
  Luminosity = 'luminosity',
}
