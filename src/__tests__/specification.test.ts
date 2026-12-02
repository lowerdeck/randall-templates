import {
  AnimProperty,
  ComponentSpec,
  componentSpec,
  ComponentType,
  defaultComponent,
  defaultWidget,
  KeyframeTrack,
  namedOutput,
  PhaseVariant,
  templateSpec,
  track,
  ZStackSpec,
} from '../specification'
import { WidgetDefinition } from '../widgets'

describe("componentSpec", () => {

  it("accepts the default component of each type, as is", () => {
    for (const type of Object.values(ComponentType)) {
      const spec = defaultComponent(type, 'name', 'id')
      expect(componentSpec.parse(spec)).toEqual(spec)
    }
  })

  it("accepts a default widget", () => {
    const definition: WidgetDefinition = {name: 'map', label: 'Map', params: [], defaults: {route: []}}
    const spec = defaultWidget(definition, 'name', 'id')
    expect(componentSpec.parse(spec)).toEqual(spec)
  })

  it("parses nested children", () => {
    const spec = root([image([text('hello'), null])])
    expect(componentSpec.parse(spec)).toEqual(spec)
  })

  it("points at an invalid nested child", () => {
    const result = componentSpec.safeParse(root([image([{...text('hello'), text: 1}])]))
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].path).toEqual(['children', 0, 'children', 0, 'text'])
  })

  it("rejects unknown component types", () => {
    expect(componentSpec.safeParse({...text('hello'), $type: 'button'}).success).toBe(false)
  })

  it("accepts dynamic attributes", () => {
    const spec = {...text('hello'), opacity: {$: 'visible ? 1 : 0'}, width: {$: 'width'}}
    expect(componentSpec.parse(spec)).toEqual(spec)
  })

  it("accepts sizes in pixels or percentages", () => {
    expect(componentSpec.safeParse({...text('hello'), width: 100, height: '50%'}).success).toBe(true)
    expect(componentSpec.safeParse({...text('hello'), width: '100px'}).success).toBe(false)
    expect(componentSpec.safeParse({...text('hello'), width: '50'}).success).toBe(false)
  })

  it("accepts media as a URL or as binary", () => {
    const binary = {type: 'image/png', binary: new Uint8Array([1, 2, 3])}
    expect(componentSpec.safeParse({...image([]), image: 'https://example.com/a.png'}).success).toBe(true)
    expect(componentSpec.safeParse({...image([]), image: binary}).success).toBe(true)
    expect(componentSpec.safeParse({...image([]), image: {type: 'image/png'}}).success).toBe(false)
  })

})

describe("ComponentSpec", () => {

  it("recognizes component specs", () => {
    expect(ComponentSpec.is(text('hello'))).toBe(true)
    expect(ComponentSpec.is({$type: 'button'})).toBe(false)
    expect(ComponentSpec.is(null)).toBe(false)
  })

  it("knows containers", () => {
    expect(ComponentSpec.isContainer(image([]))).toBe(true)
    expect(ComponentSpec.isContainer(text('hello'))).toBe(false)
    expect(ComponentSpec.isZStackContainer(image([]))).toBe(true)
    expect(ComponentSpec.isZStackContainer(defaultComponent(ComponentType.VStack, 'stack'))).toBe(false)
  })

})

describe("track", () => {

  it("accepts keyframe tracks", () => {
    const keyframes = {
      type:         'keyframe',
      component_id: 'a',
      prop:         AnimProperty.Opacity,
      keyframes:    [
        {frame: 0, value: 0, timing: 'linear'},
        {frame: 10, value: {$: 'opacity'}, timing: 'ease-in-cubic', stagger: {overlap: 2}},
      ],
    }
    expect(track.parse(keyframes)).toEqual(keyframes)
    expect(track.parse(KeyframeTrack.empty('a', AnimProperty.Scale))).toEqual({type: 'keyframe', component_id: 'a', prop: AnimProperty.Scale, keyframes: []})
  })

  it("accepts widget tracks", () => {
    const widget = {type: 'widget', component_id: 'map', animation: 'flight', from: 5, to: 25}
    expect(track.parse(widget)).toEqual(widget)
  })

  it("rejects unknown properties", () => {
    expect(track.safeParse({type: 'keyframe', component_id: 'a', prop: 'skew', keyframes: []}).success).toBe(false)
  })

})

describe("output", () => {

  it("accepts phases and stills", () => {
    expect(namedOutput.safeParse({type: 'phase', name: 'in', enabled: true, variant: PhaseVariant.BuildIn, from: 0, to: 10}).success).toBe(true)
    expect(namedOutput.safeParse({type: 'still', name: 'hold', enabled: true, frame: 5}).success).toBe(true)
    expect(namedOutput.safeParse({type: 'other', name: 'other', enabled: true, frame: 5}).success).toBe(false)
  })

})

describe("templateSpec", () => {

  it("accepts a full template", () => {
    const template = {
      width:      1920,
      height:     1080,
      fps:        25,
      params:     {groups: []},
      components: [image([text('hello')])],
      animations: {tracks: [{type: 'widget', component_id: 'map', animation: 'flight', from: 5, to: 25}]},
      outputs:    {
        full:                 null,
        named:                [
          {type: 'phase', name: 'loop', enabled: true, variant: PhaseVariant.Stable, from: 0, to: 25},
          {type: 'still', name: 'hold', enabled: true, frame: 0},
        ],
        default_image_format: 'png',
        default_video_format: 'prores.mov',
      },
    }
    expect(templateSpec.parse(template)).toEqual(template)
  })

})

function root(children: Array<ComponentSpec | null>): ZStackSpec {
  return {$type: ComponentType.ZStack, id: 'root', name: 'Root', style: {}, children}
}

function image(children: Array<unknown>) {
  return {$type: ComponentType.Image, id: 'image', name: 'Image', style: {}, image: null, children} as ComponentSpec
}

function text(text: string) {
  return {$type: ComponentType.Text, id: 'text', name: 'Text', style: {}, text} as ComponentSpec
}
