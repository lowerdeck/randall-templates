import { AnimationsSpec } from '../specification'

/** All frame numbers (and frame counts) stored in an animation spec. */
export function animationFrames(animations: AnimationsSpec): number[] {
  return [
    ...animations.tracks.flatMap(track => track.keyframes.flatMap(it => [
      it.frame,
      ...(it.stagger != null ? [it.stagger.overlap] : []),
    ])),
    ...(animations.widget_tracks ?? []).flatMap(it => [it.from, it.to]),
    ...animations.phases.flatMap(it => [it.from, it.to]),
    ...(animations.stills ?? []).map(it => it.frame),
  ]
}
