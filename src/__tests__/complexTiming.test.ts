import { ComplexTiming, WellKnownTimingFunction } from '../specification'
import { complexTiming, cubicBezier, parseTiming, toComplexTiming } from '../timing'

describe("complexTiming", () => {

  it("is linear without handles", () => {
    const linear = complexTiming({points: [{t: 0, progress: 0}, {t: 1, progress: 1}]})
    for (const t of [0, 0.25, 0.5, 0.9, 1]) {
      expect(linear(t)).toBeCloseTo(t, 6)
    }
  })

  it("goes through each of its points", () => {
    const pulse = complexTiming(pulseTiming)
    expect(pulse(0)).toBe(0)
    expect(pulse(0.5)).toBeCloseTo(1.2, 6)
    expect(pulse(1)).toBe(1)
  })

  it("matches a cubic-bezier with the same handles", () => {
    const back = cubicBezier([0.34, 1.56, 0.64, 1])
    const complex = complexTiming(toComplexTiming('cubic-bezier(0.34, 1.56, 0.64, 1)'))
    for (const t of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      expect(complex(t)).toBeCloseTo(back(t), 5)
    }
  })

  // The same values are checked in the renderer's timing_function.rs, so that both render the same.
  it("gives the values the renderer gives", () => {
    const pulse = complexTiming(pulseTiming)
    expect(pulse(0.25)).toBeCloseTo(0.825, 4)
    expect(pulse(0.75)).toBeCloseTo(1.1, 4)
  })

  it("holds its first and last progress outside of its points", () => {
    const timing = complexTiming({points: [{t: 0.2, progress: 0.1}, {t: 0.8, progress: 0.9}]})
    expect(timing(0.1)).toBe(0.1)
    expect(timing(0.9)).toBe(0.9)
  })

})

describe("toComplexTiming", () => {

  it("starts linear for a linear timing", () => {
    const timing = complexTiming(toComplexTiming(WellKnownTimingFunction.Linear))
    expect(timing(0.3)).toBeCloseTo(0.3, 5)
  })

})

describe("parseTiming of complex timings", () => {

  it("accepts complex timings", () => {
    expect(parseTiming(pulseTiming)).toEqual(pulseTiming)
  })

  it("rejects invalid complex timings", () => {
    expect(parseTiming({points: [{t: 0, progress: 0}]})).toBeNull()
    expect(parseTiming({points: [{t: 0.5, progress: 0}, {t: 0.2, progress: 1}]})).toBeNull()
    expect(parseTiming({points: [{t: 0, progress: 0}, {t: 1.5, progress: 1}]})).toBeNull()
    expect(parseTiming({points: [{t: 0, progress: 0, out: [1]}, {t: 1, progress: 1}]})).toBeNull()
    expect(parseTiming({points: 'no'})).toBeNull()
  })

})

const pulseTiming: ComplexTiming = {
  points: [
    {t: 0, progress: 0, out: [0.2, 0.6]},
    {t: 0.5, progress: 1.2, in: [-0.2, 0], out: [0.2, 0]},
    {t: 1, progress: 1, in: [-0.2, 0]},
  ],
}
