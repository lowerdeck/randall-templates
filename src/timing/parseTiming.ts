import { EnumUtil } from '@mosdev/ytil'
import { Timing, WellKnownTimingFunction } from '../specification'
import { BezierPoints, formatBezier, parseBezier, validBezierPoints } from './bezier'
import { parseComplexTiming } from './parseComplexTiming'

/**
 * Parses a keyframe timing into its canonical form: a well-known name, a CSS `cubic-bezier(x1, y1, x2, y2)` or a
 * complex timing. Also accepts the `[x1, y1, x2, y2]` arrays that older templates contain. Returns `null` if it is
 * invalid.
 */
export function parseTiming(raw: unknown): Timing | null {
  if (EnumUtil.is(WellKnownTimingFunction, raw)) { return raw }
  if (typeof raw === 'object' && raw != null && !Array.isArray(raw)) { return parseComplexTiming(raw) }

  const points = typeof raw === 'string' ? parseBezier(raw) : legacyBezier(raw)
  return points == null ? null : formatBezier(points)
}

export const INVALID_TIMING_MESSAGE = 'Use a named timing, "cubic-bezier(x1, y1, x2, y2)" with x1 and x2 between 0 and 1, or {"points": [...]} with at least two points of {t, progress, in?, out?}, t between 0 and 1 and in order.'

function legacyBezier(raw: unknown): BezierPoints | null {
  if (!Array.isArray(raw) || raw.length !== 4) { return null }
  return validBezierPoints(raw) ? raw : null
}
