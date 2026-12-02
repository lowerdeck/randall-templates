import { activeTween, animatesComponent } from '../animation'

describe("activeTween", () => {

  const keyframes = [{frame: 10}, {frame: 20}, {frame: 30}]

  it("is the tween that arrives at the next keyframe", () => {
    expect(activeTween(keyframes, 10)).toBe(1)
    expect(activeTween(keyframes, 19)).toBe(1)
    expect(activeTween(keyframes, 20)).toBe(2)
    expect(activeTween(keyframes, 29)).toBe(2)
  })

  it("is the first or last tween outside of the keyframes", () => {
    expect(activeTween(keyframes, 0)).toBe(1)
    expect(activeTween(keyframes, 30)).toBe(2)
    expect(activeTween(keyframes, 100)).toBe(2)
  })

  it("is null without tweens", () => {
    expect(activeTween([], 0)).toBeNull()
    expect(activeTween([{frame: 10}], 0)).toBeNull()
  })

})

describe("animatesComponent", () => {

  it("is true when any tween is not staggered", () => {
    expect(animatesComponent([{}, {stagger: {overlap: 0}}, {}])).toBe(true)
  })

  it("is false when all tweens are staggered, whatever the first keyframe says", () => {
    expect(animatesComponent([{}, {stagger: {overlap: 0}}])).toBe(false)
  })

  it("is true without tweens", () => {
    expect(animatesComponent([{}])).toBe(true)
  })

})
