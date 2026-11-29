import { AnimationsSpec } from '../specification'
import { OutputDefaults, templateOutputs } from './templateOutputs'

/** Whether the files a template outputs differ: an output added, removed, switched on or off, or in another format. */
export function outputsChanged(before: AnimationsSpec, after: AnimationsSpec, defaults: OutputDefaults): boolean {
  return outputsKey(before, defaults) !== outputsKey(after, defaults)
}

function outputsKey(animations: AnimationsSpec, defaults: OutputDefaults) {
  const outputs = templateOutputs(animations, defaults)
  return JSON.stringify({
    full:   outputs.full ? outputs.main.toString() : null,
    phases: outputs.phases.filter(it => it.enabled).map(it => [it.phase.name, it.format.toString()]),
    stills: outputs.stills.filter(it => it.enabled).map(it => [it.still.name, it.format.toString()]),
  })
}
