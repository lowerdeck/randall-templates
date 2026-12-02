import { minPhaseFrames, tooShortPhases } from '../phases'
import { Phase, PhaseType } from '../specification'

describe("minPhaseFrames", () => {

  it("requires half a second, rounded up", () => {
    expect(minPhaseFrames(25)).toBe(13)
    expect(minPhaseFrames(50)).toBe(25)
  })

})

describe("tooShortPhases", () => {

  it("lists the phases shorter than the minimum, of any type", () => {
    const buildIn = phase(PhaseType.BuildIn, 0, 12)
    const stable = phase(PhaseType.Stable, 12, 30)
    const buildOut = phase(PhaseType.BuildOut, 30, 32)
    expect(tooShortPhases([buildIn, stable, buildOut], 25)).toEqual([buildIn, buildOut])
  })

  it("accepts phases of the minimum length", () => {
    expect(tooShortPhases([phase(PhaseType.Stable, 0, 13)], 25)).toEqual([])
  })

})

function phase(type: PhaseType, from: number, to: number): Phase {
  return {type, from, to}
}
