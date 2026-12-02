import { OutputFiletype, OutputFormat, videoCodecList } from '../outputs'

describe("OutputFormat", () => {

  it("round-trips its string form", () => {
    for (const raw of ['png', 'jpeg(85)', 'webp', 'webp(70)', 'avif(60)', 'prores.mov', 'libx264.mp4', 'libvpx-vp9.webm', 'ffv1.mkv']) {
      expect(OutputFormat.parse(raw).toString()).toBe(raw)
    }
  })

  it("understands the legacy short forms", () => {
    expect(OutputFormat.parse('jpeg').toString()).toBe('jpeg(85)')
    expect(OutputFormat.parse('mov').toString()).toBe('prores.mov')
    expect(OutputFormat.parse('mp4').toString()).toBe('libx264.mp4')
  })

  it("rejects invalid formats", () => {
    expect(OutputFormat.tryParse('gif')).toBeNull()
    expect(OutputFormat.tryParse('jpeg(0)')).toBeNull()
    expect(OutputFormat.tryParse('jpeg(101)')).toBeNull()
    expect(OutputFormat.tryParse('png(50)')).toBeNull()
    expect(OutputFormat.tryParse('prores.png')).toBeNull()
    expect(() => OutputFormat.parse('gif')).toThrow()
  })

  it("knows its kind and losslessness", () => {
    expect(OutputFormat.png().isImage).toBe(true)
    expect(OutputFormat.png().lossless).toBe(true)
    expect(OutputFormat.webp().lossless).toBe(true)
    expect(OutputFormat.webp(80).lossless).toBe(false)
    expect(OutputFormat.video('prores').isVideo).toBe(true)
    expect(OutputFormat.video('prores').fileType).toBe(OutputFiletype.QuickTime)
    expect(OutputFormat.video('libx264').fileType).toBe(OutputFiletype.MP4)
  })

  it("uses jpg as the JPEG extension", () => {
    expect(OutputFormat.jpeg(80).extension).toBe('jpg')
    expect(OutputFormat.video('libvpx-vp9').extension).toBe('webm')
  })

  it("compares by its string form", () => {
    expect(OutputFormat.parse('mov').equals(OutputFormat.video('prores'))).toBe(true)
    expect(OutputFormat.jpeg(80).equals(OutputFormat.jpeg(70))).toBe(false)
    expect(OutputFormat.png().equals(null)).toBe(false)
  })

})

describe("videoCodecs", () => {

  it("lists each codec once", () => {
    const ids = videoCodecList.map(it => it.id)
    expect(ids).toEqual([...new Set(ids)])
  })

})
