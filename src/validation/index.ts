import { z } from 'zod'
import { TemplateSpec } from '../specification'
import { validateOutputs } from './outputs'

export function validateTemplate(spec: TemplateSpec) {
  const issues: z.core.$ZodIssue[] = []
  validateOutputs(spec, issues)
  return issues
}