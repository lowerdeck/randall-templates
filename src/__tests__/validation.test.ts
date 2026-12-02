import { z } from 'zod'
import { NamedOutput, PhaseVariant, TemplateSpec } from '../specification'

describe("TemplateSpec.validatePublished", () => {

  it("accepts distinct names", () => {
    expect(TemplateSpec.validatePublished(spec([phase('in', 0, 13), still('hold')]))).toEqual([])
  })

  it("flags duplicate names, ignoring case and whitespace", () => {
    const issues = TemplateSpec.validatePublished(spec([phase('Loop', 0, 13), still('hold'), still(' loop ')]))
    expect(issues.map(codeAndPath)).toEqual([['duplicate', ['outputs', 'named', 2, 'name']]])
  })

  it("flags the names of the outputs that are added automatically", () => {
    const issues = TemplateSpec.validatePublished(spec([phase('full', 0, 13), still('Default')]))
    expect(issues.map(codeAndPath)).toEqual([
      ['reserved', ['outputs', 'named', 0, 'name']],
      ['reserved', ['outputs', 'named', 1, 'name']],
    ])
  })

  it("flags blank names", () => {
    const issues = TemplateSpec.validatePublished(spec([still(' ')]))
    expect(issues.map(codeAndPath)).toEqual([['blank', ['outputs', 'named', 0, 'name']]])
  })

  it("flags phases shorter than half a second, rounded up", () => {
    const issues = TemplateSpec.validatePublished(spec([
      phase('in', 0, 12),
      phase('loop', 12, 30),
      phase('out', 30, 32),
    ]))
    expect(issues.map(it => it.path)).toEqual([
      ['outputs', 'named', 0],
      ['outputs', 'named', 2],
    ])
  })

  it("accepts phases of the minimum length", () => {
    expect(TemplateSpec.validatePublished(spec([phase('loop', 0, 13)]))).toEqual([])
  })

  it("scales the minimum with the frame rate", () => {
    expect(TemplateSpec.validatePublished(spec([phase('loop', 0, 24)], 50))).toHaveLength(1)
    expect(TemplateSpec.validatePublished(spec([phase('loop', 0, 25)], 50))).toEqual([])
  })

  it("ignores stills", () => {
    expect(TemplateSpec.validatePublished(spec([still('hold')]))).toEqual([])
  })

})

function spec(named: NamedOutput[], fps: number = 25): TemplateSpec {
  return {
    width:      1920,
    height:     1080,
    fps,
    params:     {groups: []},
    components: [],
    animations: {tracks: []},
    outputs:    {full: null, named, default_image_format: 'png', default_video_format: 'prores.mov'},
  }
}

function phase(name: string, from: number, to: number): NamedOutput {
  return {type: 'phase', name, enabled: true, variant: PhaseVariant.Stable, from, to}
}

function still(name: string): NamedOutput {
  return {type: 'still', name, enabled: true, frame: 0}
}

function codeAndPath(issue: z.core.$ZodIssue) {
  return [(issue as z.core.$ZodIssueCustom).params?.code, issue.path]
}
