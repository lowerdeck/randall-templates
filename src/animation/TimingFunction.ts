import { EnumUtil, objectEntries } from '@mosdev/ytil'
import { isEqual } from 'lodash'
import { z } from 'zod'

export class TimingFunction {

  constructor(
    public readonly points: TimingPoint[],
  ) {}

  // #region Parsing & factory

  public static validate(spec: TimingFunctionSpec) {
    return TimingFunction.safeFromSpec(spec) != null
  }

  public static fromSpec(spec: TimingFunctionSpec) {
    const parsed = TimingFunction.safeFromSpec(spec)
    if (parsed == null) {
      throw new InvalidTimingFunctionError(spec)
    }

    return parsed
  }

  public static safeFromSpec(spec: TimingFunctionSpec) {
    if (typeof spec !== 'string') {
      const result = z.array(timingPoint).safeParse(spec)
      if (!result.success) { return null }

      return new TimingFunction(result.data)
    }


    const named = EnumUtil.safeCoerce(NamedTimingFunction, spec)
    if (named != null) {
      return TimingFunction.fromNamed(named)
    }

    const bezierPoints = this.safeParseBezier(spec)
    if (bezierPoints != null) {
      return TimingFunction.fromBezier(bezierPoints)
    }

    return null
  }

  private static safeParseBezier(spec: string): BezierPoints | null {
    const match = spec.trim().match(/^cubic-bezier\(\s*([-.0-9]+)\s*,\s*([-.0-9]+)\s*,\s*([-.0-9]+)\s*,\s*([-.0-9]+)\s*\)$/)
    if (match == null) { return null }

    const x1 = parseFloat(match[1])
    const y1 = parseFloat(match[2])
    const x2 = parseFloat(match[3])
    const y2 = parseFloat(match[4])
    
    const points = [x1, y1, x2, y2]
    if (points.some(it => !Number.isFinite(it))) { return null }
    if (x1 < 0 || x1 > 1) { return null }
    if (x2 < 0 || x2 > 1) { return null }

    return [x1, y1, x2, y2]
  }

  public static fromNamed(name: NamedTimingFunction) {
    const bezier = namedBeziers[name]
    return TimingFunction.fromBezier(bezier)
  }

  // Handles are relative to their points, as the renderer reads them.
  public static fromBezier(points: BezierPoints) {
    const [cp1x, cp1y, cp2x, cp2y] = points
    return new TimingFunction([
      {t: 0, progress: 0, out: [cp1x, cp1y]},
      {t: 1, progress: 1, in: [cp2x - 1, cp2y - 1]},
    ])
  }

  public toSpec(): TimingFunctionSpec {
    const name = this.asNamed()
    if (name != null) { return name }

    const bezier = this.asBezier()
    if (bezier != null) { return `cubic-bezier(${bezier.join(', ')})` }

    return this.points
  }

  // #endregion

  // #region Conversion

  public asNamed(): NamedTimingFunction | null {
    const bezier = this.asBezier()
    if (bezier == null) { return null }

    for (const [name, points] of objectEntries(namedBeziers)) {
      if (isEqual(points, bezier)) {
        return name
      }
    }

    return null
  }

  public asBezier(): BezierPoints | null {
    if (this.points.length !== 2) { return null }
    
    const p0 = this.points[0]
    if (p0.t !== 0 || p0.progress !== 0 || p0?.out == null) { return null }

    const p1 = this.points[1]
    if (p1.t !== 1 || p1.progress !== 1 || p1?.in == null) { return null }

    return [
      roundBezier(p0.out[0]),
      roundBezier(p0.out[1]),
      roundBezier(p1.in[0] + 1),
      roundBezier(p1.in[1] + 1),
    ]
  }

  // #endregion

}

export type TimingFunctionSpec = string | TimingPoint[]

// Undoes the floating point error of making the second handle relative.
function roundBezier(value: number) {
  return Math.round(value * 1e9) / 1e9
}

export type BezierPoints = [cp1x: number, cp1y: number, cp2x: number, cp2y: number]

export const timingPoint = z.object({
  t:        z.number().min(0).max(1),
  progress: z.number(),
  in:       z.tuple([z.number(), z.number()]).optional(),
  out:      z.tuple([z.number(), z.number()]).optional(),
})

export const timingFunction = z.union([
  z.string(),
  z.array(timingPoint),
]).refine(TimingFunction.validate)

export type TimingPoint = z.output<typeof timingPoint>

export enum NamedTimingFunction {
  Linear = 'linear',

  EaseInQuad = 'ease-in-quad',
  EaseOutQuad = 'ease-out-quad',
  EaseInOutQuad = 'ease-in-out-quad',

  EaseInCubic = 'ease-in-cubic',
  EaseOutCubic = 'ease-out-cubic',
  EaseInOutCubic = 'ease-in-out-cubic',
}

const namedBeziers: Record<NamedTimingFunction, BezierPoints> = {
  [NamedTimingFunction.Linear]:         [0, 0, 1, 1],
  [NamedTimingFunction.EaseInQuad]:     [0.11, 0, 0.5, 0],
  [NamedTimingFunction.EaseOutQuad]:    [0.5, 1, 0.89, 1],
  [NamedTimingFunction.EaseInOutQuad]:  [0.45, 0, 0.55, 1],
  [NamedTimingFunction.EaseInCubic]:    [0.32, 0, 0.67, 0],
  [NamedTimingFunction.EaseOutCubic]:   [0.33, 1, 0.68, 1],
  [NamedTimingFunction.EaseInOutCubic]: [0.65, 0, 0.35, 1],
}

export class InvalidTimingFunctionError extends Error {

  constructor(
    public readonly spec: TimingFunctionSpec,
  ) {
    super(`Invalid timing function spec: ${spec}`)
  }

}