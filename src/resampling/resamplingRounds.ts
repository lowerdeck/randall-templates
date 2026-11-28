import { AnimationsSpec } from '../specification'
import { animationFrames } from './animationFrames'

/**
 * Whether resampling would have to round any frame. Frame f maps exactly iff f * to is divisible by from, i.e. iff
 * f is a multiple of from / gcd(from, to).
 */
export function resamplingRounds(animations: AnimationsSpec, fromFps: number, toFps: number): boolean {
  const step = fromFps / gcd(fromFps, toFps)
  return animationFrames(animations).some(frame => frame % step !== 0)
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}
