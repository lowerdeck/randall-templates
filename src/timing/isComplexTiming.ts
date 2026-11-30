import { ComplexTiming, Timing } from '../specification'

export function isComplexTiming(timing: Timing): timing is ComplexTiming {
  return typeof timing === 'object'
}
