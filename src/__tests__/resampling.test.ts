import { resampleAnimations, resampleFrame, resamplingRounds } from '../resampling'
import { AnimationsSpec, AnimProperty, PhaseType, WellKnownTimingFunction } from '../specification'

describe("resampleFrame", () => {

  it("keeps the time code", () => {
    expect(resampleFrame(10, 25, 50)).toBe(20)
    expect(resampleFrame(10, 50, 25)).toBe(5)
  })

  it("rounds to a whole frame", () => {
    expect(resampleFrame(11, 50, 25)).toBe(6)
    expect(resampleFrame(1, 25, 30)).toBe(1)
  })

})

describe("resamplingRounds", () => {

  it("doesn't round when going up by a whole factor", () => {
    expect(resamplingRounds(spec([3, 7]), 25, 50)).toBe(false)
  })

  it("only rounds frames that aren't a multiple of from / gcd(from, to)", () => {
    expect(resamplingRounds(spec([0, 10, 20]), 50, 25)).toBe(false)
    expect(resamplingRounds(spec([0, 11]), 50, 25)).toBe(true)
    expect(resamplingRounds(spec([0, 25, 50]), 25, 30)).toBe(false)
    expect(resamplingRounds(spec([0, 24]), 25, 30)).toBe(true)
  })

})

describe("resampleAnimations", () => {

  it("converts keyframes, phases, stills, widget tracks and stagger overlaps", () => {
    const animations: AnimationsSpec = {
      ...spec([0, 10]),
      phases:        [{type: PhaseType.Stable, name: 'stable', from: 0, to: 30}],
      stills:        [{name: 'still', frame: 15}],
      widget_tracks: [{component_id: 'map', animation: 'flight', from: 5, to: 25}],
    }
    animations.tracks[0].keyframes[1].stagger = {overlap: 4}

    const result = resampleAnimations(animations, 25, 50)
    expect(result.tracks[0].keyframes.map(it => it.frame)).toEqual([0, 20])
    expect(result.tracks[0].keyframes[1].stagger?.overlap).toBe(8)
    expect(result.phases[0]).toMatchObject({from: 0, to: 60})
    expect(result.stills?.[0].frame).toBe(30)
    expect(result.widget_tracks?.[0]).toMatchObject({from: 10, to: 50})
  })

  it("keeps the last of keyframes rounded onto the same frame", () => {
    const result = resampleAnimations(spec([0, 9, 10]), 50, 25)
    expect(result.tracks[0].keyframes.map(it => [it.frame, it.value])).toEqual([[0, 0], [5, 10]])
  })

})

function spec(frames: number[]): AnimationsSpec {
  return {
    phases: [],
    tracks: [{
      component_id: 'a',
      prop:         AnimProperty.Opacity,
      keyframes:    frames.map(frame => ({frame, value: frame, timing: WellKnownTimingFunction.Linear})),
    }],
  }
}
