import { isPlainObject } from '@mosdev/ytil'
import { z } from 'zod'

export type Attribute<T> = T | {$: string}

export namespace Attribute {

  export function isDynamic(value: any): value is {$: string} {
    if (!isPlainObject(value)) { return false }
    return typeof value.$ === 'string'
  }

}

export function attribute<S extends z.ZodType>(schema: S) {
  return z.union([schema, dynamicAttribute])
}

const dynamicAttribute = z.object({$: z.string()})
