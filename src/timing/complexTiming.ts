import { ComplexTiming, ComplexTimingPoint } from '../specification'

/**
 * The easing of a complex timing: maps progress in time to progress in value, by solving the segment that the time
 * falls in. Kept in line with `TimingFunction::from_complex()` in the renderer.
 */
export function complexTiming({points}: ComplexTiming): (t: number) => number {
  if (points.length === 0) { return t => t }

  const first = points[0]
  const last = points[points.length - 1]

  return (t: number) => {
    if (t <= first.t) { return first.progress }
    if (t >= last.t) { return last.progress }

    let index = 0
    while (index < points.length - 2 && points[index + 1].t <= t) { index++ }
    return segmentProgress(points[index], points[index + 1], t)
  }
}

function segmentProgress(from: ComplexTimingPoint, to: ComplexTimingPoint, t: number): number {
  const x0 = from.t
  const x3 = to.t
  if (x3 <= x0) { return to.progress }

  // Time can't go back, so the handles are kept within the segment.
  const x1 = clamp(x0 + (from.out?.[0] ?? 0), x0, x3)
  const x2 = clamp(x3 + (to.in?.[0] ?? 0), x0, x3)
  const y0 = from.progress
  const y1 = y0 + (from.out?.[1] ?? 0)
  const y3 = to.progress
  const y2 = y3 + (to.in?.[1] ?? 0)

  let lo = 0
  let hi = 1
  for (let i = 0; i < BISECTION_ITERATIONS; i++) {
    const s = (lo + hi) / 2
    if (cubic(x0, x1, x2, x3, s) < t) { lo = s } else { hi = s }
  }
  return cubic(y0, y1, y2, y3, (lo + hi) / 2)
}

function cubic(p0: number, p1: number, p2: number, p3: number, s: number) {
  const r = 1 - s
  return r * r * r * p0 + 3 * r * r * s * p1 + 3 * r * s * s * p2 + s * s * s * p3
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

const BISECTION_ITERATIONS = 40
