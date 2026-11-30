import { EnumUtil } from '@mosdev/ytil'
import { ComplexTiming, Timing, WellKnownTimingFunction } from '../specification'
import { BezierPoints, parseBezier } from './bezier'
import { isComplexTiming } from './isComplexTiming'

/** A complex timing to start editing from, that eases like the given timing (closely, for the named ones). */
export function toComplexTiming(timing: Timing): ComplexTiming {
  if (isComplexTiming(timing)) { return timing }

  const [x1, y1, x2, y2] = EnumUtil.is(WellKnownTimingFunction, timing)
    ? wellKnownBeziers[timing]
    : parseBezier(timing) ?? wellKnownBeziers[WellKnownTimingFunction.Linear]

  return {
    points: [
      {t: 0, progress: 0, out: [x1, y1]},
      {t: 1, progress: 1, in: [x2 - 1, y2 - 1]},
    ],
  }
}

const wellKnownBeziers: Record<WellKnownTimingFunction, BezierPoints> = {
  [WellKnownTimingFunction.Linear]:         [0, 0, 1, 1],
  [WellKnownTimingFunction.EaseInQuad]:     [0.11, 0, 0.5, 0],
  [WellKnownTimingFunction.EaseOutQuad]:    [0.5, 1, 0.89, 1],
  [WellKnownTimingFunction.EaseInOutQuad]:  [0.45, 0, 0.55, 1],
  [WellKnownTimingFunction.EaseInCubic]:    [0.32, 0, 0.67, 0],
  [WellKnownTimingFunction.EaseOutCubic]:   [0.33, 1, 0.68, 1],
  [WellKnownTimingFunction.EaseInOutCubic]: [0.65, 0, 0.35, 1],
}
