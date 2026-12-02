import { InvalidTimingFunctionError, NamedTimingFunction, TimingFunction } from '../animation'

describe("TimingFunction.safeFromSpec", () => {

  it("accepts named timings", () => {
    for (const name of Object.values(NamedTimingFunction)) {
      expect(TimingFunction.safeFromSpec(name)).toBeInstanceOf(TimingFunction)
    }
  })

  it("accepts cubic-bezier strings, with y values outside 0–1 for overshoot", () => {
    expect(TimingFunction.safeFromSpec('cubic-bezier(0.34,1.56,  0.64 ,1)')).not.toBeNull()
    expect(TimingFunction.safeFromSpec('cubic-bezier(0.5, -0.6, 0.5, 1.6)')).not.toBeNull()
  })

  it("rejects invalid timings", () => {
    expect(TimingFunction.safeFromSpec('bouncy')).toBeNull()
    expect(TimingFunction.safeFromSpec('cubic-bezier(0.1, 0.2, 0.3)')).toBeNull()
    expect(TimingFunction.safeFromSpec('cubic-bezier(0.1, 0.2, , 0.3)')).toBeNull()
    expect(TimingFunction.safeFromSpec('cubic-bezier(a, 0.2, 0.3, 0.4)')).toBeNull()
    expect(TimingFunction.safeFromSpec('cubic-bezier(1.2, 0, 0.5, 1)')).toBeNull()
    expect(TimingFunction.safeFromSpec('cubic-bezier(0.5, 0, -0.1, 1)')).toBeNull()
  })

  it("takes points as they are", () => {
    const points = [{t: 0, progress: 0, out: [0.2, 0.6] as [number, number]}, {t: 1, progress: 1}]
    expect(TimingFunction.safeFromSpec(points)?.points).toEqual(points)
  })

})

describe("TimingFunction.fromSpec", () => {

  it("throws on invalid timings", () => {
    expect(() => TimingFunction.fromSpec('bouncy')).toThrow(InvalidTimingFunctionError)
  })

})

describe("TimingFunction.fromBezier", () => {

  it("goes from (0, 0) to (1, 1), with handles relative to the points", () => {
    expect(TimingFunction.fromBezier([0.34, 1.56, 0.64, 1]).points).toEqual([
      {t: 0, progress: 0, out: [0.34, 1.56]},
      {t: 1, progress: 1, in: [0.64 - 1, 0]},
    ])
  })

})

describe("TimingFunction conversion", () => {

  it("round-trips its bezier", () => {
    expect(TimingFunction.fromBezier([0.34, 1.56, 0.64, 1]).asBezier()).toEqual([0.34, 1.56, 0.64, 1])
  })

  it("knows its name", () => {
    expect(TimingFunction.fromNamed(NamedTimingFunction.EaseInOutCubic).asNamed()).toBe(NamedTimingFunction.EaseInOutCubic)
    expect(TimingFunction.fromBezier([0.34, 1.56, 0.64, 1]).asNamed()).toBeNull()
  })

  it("is no bezier with other than two points", () => {
    const timing = new TimingFunction([{t: 0, progress: 0}, {t: 0.5, progress: 1.2}, {t: 1, progress: 1}])
    expect(timing.asBezier()).toBeNull()
  })

})

describe("TimingFunction.toSpec", () => {

  it("gives a name for named timings", () => {
    expect(TimingFunction.fromSpec('ease-in-out-cubic').toSpec()).toBe('ease-in-out-cubic')
    expect(TimingFunction.fromSpec('cubic-bezier(0, 0, 1, 1)').toSpec()).toBe('linear')
  })

  it("canonicalizes cubic-bezier strings", () => {
    expect(TimingFunction.fromSpec('cubic-bezier(0.34,1.56,  0.64 ,1)').toSpec()).toBe('cubic-bezier(0.34, 1.56, 0.64, 1)')
  })

  it("gives the points of other timings", () => {
    const points = [{t: 0, progress: 0}, {t: 0.5, progress: 1.2}, {t: 1, progress: 1}]
    expect(new TimingFunction(points).toSpec()).toEqual(points)
  })

})
