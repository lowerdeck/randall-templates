import { z } from 'zod'
import { attribute } from '../Attribute'
import { ComponentType, componentSpecCommon } from './common'

// An instance of a widget: a component with hard-wired behavior (like a map), configured through props. The props
// are described by the params in the widget's definition.
export const widgetSpec = componentSpecCommon.extend({
  $type:  z.literal(ComponentType.Widget),
  widget: z.string(),
  props:  z.record(z.string(), attribute(z.unknown())),
})
export type WidgetSpec = z.output<typeof widgetSpec>
