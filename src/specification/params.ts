import { z } from 'zod'
import { ParamScope } from '../params/types'

const paramResolver = z.object({
  name:    z.string(),
  options: z.record(z.string(), z.any()),
})

const paramCommon = {
  name:  z.string().max(64),
  label: z.string().max(512),
  scope: z.enum(ParamScope).default(ParamScope.Regular),
  
  resolvers: z.array(paramResolver).default([]),
  default:   z.any().optional(),

  optional: z.boolean().default(false),
}

const textParam = z.object({
  type: z.literal('text'),
  ...paramCommon,

  regexp:     z.string().optional(),
  min_length: z.int().nonnegative().optional(),
  max_length: z.int().nonnegative().optional(),
  multiline:  z.boolean().optional().default(false),
})

const imageParam = z.object({
  type: z.literal('image'),
  ...paramCommon,
})

const numberParam = z.object({
  type: z.literal('number'),
  ...paramCommon,

  min: z.number().optional(),
  max: z.number().optional(),
  int: z.boolean().optional().default(true),
})

const booleanParam = z.object({
  type: z.literal('boolean'),
  ...paramCommon,

  yes_label: z.string().min(1).max(64).nullable().default(null),
  no_label:  z.string().min(1).max(64).nullable().default(null),
})

const choiceParam = z.object({
  type:    z.literal('choice'),
  variant: z.enum(['select', 'buttons']).default('select'),
  ...paramCommon,

  choices: z.array(z.union([
    z.string(),
    z.object({
      value: z.union([z.string(), z.number()]),
      label: z.string().max(64),
    }),
  ])),
})

const param = z.discriminatedUnion('type', [
  textParam,
  imageParam,
  numberParam,
  booleanParam,
  choiceParam,
])

export const paramTypes = [
  'text',
  'image',
  'number', 
  'boolean',
  'choice',
] as const

const paramGroup = z.object({
  group:  z.string().max(64),
  params: z.array(param),
})

export const schemas = {
  params: z.array(paramGroup).default(() => []),
  paramGroup,
  param,
}

export type Param =
  | TextParam
  | ImageParam
  | NumberParam
  | BooleanParam
  | ChoiceParam

export type TextParam = z.output<typeof textParam>
export type ImageParam = z.output<typeof imageParam>
export type NumberParam = z.output<typeof numberParam>
export type BooleanParam = z.output<typeof booleanParam>
export type ChoiceParam = z.output<typeof choiceParam>

export interface ParamGroup {
  group: string
  params: Param[]
}
// #region Empty param & defaults

export function buildParam<P extends Param>(type: P['type'], name: string, label: string, extra: Partial<P> = {}): P {
  const common = {
    name,
    label,
    scope:     ParamScope.Regular,
    resolvers: [],
    optional:  true,
  }

  switch (type) {
  case 'text': return {type: 'text', multiline: false, ...common, ...extra} as TextParam as P
  case 'boolean': return {type: 'boolean', yes_label: null, no_label: null, ...common, ...extra} as BooleanParam as P
  case 'choice': return {type: 'choice', variant: 'select', choices: [], ...common, ...extra} as ChoiceParam as P
  case 'image': return {type: 'image', ...common, ...extra} as ImageParam as P
  case 'number': return {type: 'number', int: true, ...common, ...extra} as NumberParam as P
  }
}

export function paramDefault(param: Param) {
  if (param.default !== undefined) {
    return param.default
  }

  switch (param.type) {
  case 'text': return ''
  case 'boolean': return false
  default: return null
  }
}

// #endregion

export const paramsSpec = z.object({
  groups: z.array(paramGroup),
})
export type ParamsSpec = z.output<typeof paramsSpec>