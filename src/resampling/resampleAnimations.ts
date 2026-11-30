import { uniqBy } from 'lodash'
import { AnimationsSpec, Keyframe, Track } from '../specification'
import { resampleFrame } from './resampleFrame'

/** Converts all frames in the spec so that their time codes stay the same at the new frame rate. */
export function resampleAnimations(animations: AnimationsSpec, fromFps: number, toFps: number): AnimationsSpec {
  const frame = (it: number) => resampleFrame(it, fromFps, toFps)

  const result: AnimationsSpec = {
    ...animations,
    tracks: animations.tracks.map(track => resampleTrack(track, frame)),
    phases: animations.phases.map(it => ({...it, from: frame(it.from), to: frame(it.to)})),
  }

  if (animations.stills != null) {
    // Stills are identified by their frame, so ones rounded onto the same frame merge.
    result.stills = uniqBy(animations.stills.map(it => ({...it, frame: frame(it.frame)})), it => it.frame)
  }
  if (animations.widget_tracks != null) {
    result.widget_tracks = animations.widget_tracks.map(it => ({...it, from: frame(it.from), to: frame(it.to)}))
  }

  return result
}

function resampleTrack(track: Track, frame: (it: number) => number): Track {
  const keyframes = track.keyframes.map((it): Keyframe => {
    const keyframe: Keyframe = {...it, frame: frame(it.frame)}
    if (it.stagger != null) {
      keyframe.stagger = {...it.stagger, overlap: frame(it.stagger.overlap)}
    }
    return keyframe
  })

  return {
    ...track,
    // Of keyframes rounded onto the same frame, the last one wins.
    keyframes: uniqBy([...keyframes].reverse(), it => it.frame).reverse(),
  }
}
