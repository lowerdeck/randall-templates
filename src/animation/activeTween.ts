/**
 * The index of the keyframe that the tween at the given frame arrives at. Before the first keyframe, that's the first
 * tween, and after the last keyframe the last one, as their values are held. `null` if there are no tweens.
 */
export function activeTween(keyframes: ReadonlyArray<{frame: number}>, frame: number): number | null {
  if (keyframes.length < 2) { return null }

  for (let index = 1; index < keyframes.length - 1; index++) {
    if (keyframes[index].frame > frame) { return index }
  }
  return keyframes.length - 1
}
