import { Keyframe } from '../specification'

/**
 * Whether a track animates the component itself, rather than only its children or text units: when any of its
 * tweens is not staggered, or it has no tweens. It then takes the property over from the component.
 */
export function animatesComponent(keyframes: ReadonlyArray<Pick<Keyframe, 'stagger'>>): boolean {
  return keyframes.length < 2 || keyframes.slice(1).some(it => it.stagger == null)
}
