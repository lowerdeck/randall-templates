import { objectEntries } from '@mosdev/ytil'
import { set } from 'lodash'
import { componentId } from '../ids'
import { WidgetDefinition } from '../widgets'
import { ComponentType } from './common'
import { BlendMode, ComponentSpec } from './components'
import { ResizeMode } from './media'
import { TextTransform, TextUnit } from './text'
import { WidgetSpec } from './widgets'

export function defaultComponent<C extends ComponentSpec>(type: C['$type'], name: string, id: string = componentId()): C {
  const empty = ComponentSpec.empty(type, id, name)
  const defaults = propertyDefaults(type)
  for (const [path, value] of objectEntries(defaults)) {
    set(empty, path, value)
  }
  return empty
}

export function defaultWidget(definition: WidgetDefinition, name: string, id: string = componentId()): WidgetSpec {
  return {
    ...defaultComponent<WidgetSpec>(ComponentType.Widget, name, id),
    widget: definition.name,
    props:  WidgetDefinition.defaultProps(definition),
  }
}

export function propertyDefault(type: ComponentType | undefined, prop: string): unknown {
  const defaults = type != null ? propertyDefaults(type) : $componentDefaultsCommon
  return defaults[prop]
}

export function propertyDefaults(type: ComponentType): Record<string, unknown> {
  switch (type) {
  case ComponentType.Text:
    return $textComponentDefaults
  case ComponentType.Image:
    return $imageComponentDefaults
  case ComponentType.Video:
    return $videoComponentDefaults
  case ComponentType.HStack:
  case ComponentType.VStack:
    return $stackComponentDefaults
  default:
    return $componentDefaultsCommon
  }
}

const $componentDefaultsCommon: Record<string, unknown> = {
  'padding': 0,

  'flex_basis':  'auto',
  'flex_grow':   0,
  'flex_shrink': 0,

  'style.border_width':  0,
  'style.border_radius': 0,

  'style.shadow_blur':   0,
  'style.shadow_offset': [0, 0],

  'style.inset_shadow_blur':   0,
  'style.inset_shadow_offset': [0, 0],

  'style.blur': 0,

  'style.blend_mode': BlendMode.Normal,

  'scale':       1,
  'rotate':      0,
  'translate_x': 0,
  'translate_y': 0,
  'opacity':     1,

  'clip': false,
}

const $stackComponentDefaults: Record<string, unknown> = {
  ...$componentDefaultsCommon,

  'align':   'stretch',
  'justify': 'start',
  'gap':     0,
}

const $textComponentDefaults: Record<string, unknown> = {
  ...$componentDefaultsCommon,
  
  'style.fill':           '#000000',
  'style.font_family':    "Arial",
  'style.font_size':      32,
  'style.font_subfamily': 'Regular',

  'style.text_stroke_width': 0,
  'style.text_transform':    TextTransform.None,
  'style.fill_scope':        TextUnit.Block,
}

const $imageComponentDefaults: Record<string, unknown> = {
  ...$componentDefaultsCommon,

  'aspect_ratio':    1,
  'resize_mode':     ResizeMode.Contain,
  'image_placement': 'center',
  'image_offset':    [0, 0],
}

const $videoComponentDefaults: Record<string, unknown> = {
  ...$componentDefaultsCommon,

  'aspect_ratio':    1,
  'resize_mode':     ResizeMode.Contain,
  'video_placement': 'center',
  'video_offset':    [0, 0],
}