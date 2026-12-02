import { z } from 'zod'
import { DEFAULT_OUTPUT_NAME, FULL_OUTPUT_NAME, TemplateSpec } from '../specification'

export function validateOutputs(spec: TemplateSpec, issues: z.core.$ZodIssue[]) {
  validateOutputNames(spec, issues)
  validatePhaseDurations(spec, issues)
}

// Outputs are identified by name, also in Cuez and in render results, so names must be unique and must not clash
// with the outputs that are added automatically. Case is ignored, to keep names apart for people too.
function validateOutputNames(spec: TemplateSpec, issues: z.core.$ZodIssue[]) {
  const seen = new Set<string>()

  for (const [index, output] of spec.outputs.named.entries()) {
    const path = ['outputs', 'named', index, 'name']
    const key = output.name.trim().toLowerCase()

    if (key === '') {
      issues.push({
        code:    'custom', 
        params:  {code: 'blank'}, 
        message: "An output must have a name.", 
        path,
      })
    } else if (RESERVED_NAMES.includes(key)) {
      issues.push({
        code:    'custom', 
        params:  {code: 'reserved'}, 
        message: `The name "${output.name}" is reserved.`, 
        path,
      })
    } else if (seen.has(key)) {
      issues.push({
        code:    'custom', 
        params:  {code: 'duplicate'}, 
        message: `There is already an output named "${output.name}".`, 
        path,
      })
    }

    seen.add(key)
  }
}

function validatePhaseDurations(spec: TemplateSpec, issues: z.core.$ZodIssue[]) {
  const minFrames = Math.ceil(MIN_PHASE_SECONDS * spec.fps)

  for (const [index, output] of spec.outputs.named.entries()) {
    if (output.type !== 'phase') { continue }

    const frameCount = output.to - output.from
    if (frameCount < minFrames) {
      issues.push({
        code:    'custom',
        params:  {code: 'too_short'},
        message: `A phase must be at a minimum 0.5s (${minFrames} frame(s)).`,
        path:    ['outputs', 'named', index],
      })
    }
  }
}

const MIN_PHASE_SECONDS = 0.5
const RESERVED_NAMES = [FULL_OUTPUT_NAME, DEFAULT_OUTPUT_NAME].map(it => it.toLowerCase())
