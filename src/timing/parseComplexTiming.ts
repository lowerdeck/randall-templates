import { ComplexTiming, ComplexTimingPoint } from '../specification'

/** Parses a complex timing, which needs at least two points, in order of time. Returns `null` if it is invalid. */
export function parseComplexTiming(raw: unknown): ComplexTiming | null {
  if (typeof raw !== 'object' || raw == null || !('points' in raw) || !Array.isArray(raw.points)) { return null }
  if (raw.points.length < 2) { return null }

  const points: ComplexTimingPoint[] = []
  for (const rawPoint of raw.points) {
    const point = parsePoint(rawPoint)
    if (point == null) { return null }
    if (points.length > 0 && point.t < points[points.length - 1].t) { return null }
    points.push(point)
  }
  return {points}
}

function parsePoint(raw: unknown): ComplexTimingPoint | null {
  if (typeof raw !== 'object' || raw == null) { return null }

  const {t, progress, in: handleIn, out: handleOut} = raw as Record<string, unknown>
  if (!isFiniteNumber(t) || t < 0 || t > 1 || !isFiniteNumber(progress)) { return null }

  const point: ComplexTimingPoint = {t, progress}
  if (handleIn !== undefined) {
    if (!isHandle(handleIn)) { return null }
    point.in = [handleIn[0], handleIn[1]]
  }
  if (handleOut !== undefined) {
    if (!isHandle(handleOut)) { return null }
    point.out = [handleOut[0], handleOut[1]]
  }
  return point
}

function isHandle(raw: unknown): raw is [number, number] {
  return Array.isArray(raw) && raw.length === 2 && raw.every(isFiniteNumber)
}

function isFiniteNumber(raw: unknown): raw is number {
  return typeof raw === 'number' && Number.isFinite(raw)
}
