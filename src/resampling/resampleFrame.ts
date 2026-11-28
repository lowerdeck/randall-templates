/** The frame at `toFps` with the same time code as `frame` at `fromFps`, rounded to a whole frame. */
export function resampleFrame(frame: number, fromFps: number, toFps: number): number {
  return Math.round(frame * toFps / fromFps)
}
