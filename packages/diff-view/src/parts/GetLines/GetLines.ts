const lineBreakPattern = /\r\n|\r|\n/

// Rendering and editing split the same large content several times per key, so the last results are kept.
const MaxCacheSize = 4
const cachedContents: string[] = []
const cachedLines: (readonly string[])[] = []

const splitLines = (content: string): readonly string[] => {
  return content ? content.split(lineBreakPattern) : ['']
}

// Splits on CRLF, lone CR and LF, so that no row keeps a trailing \r and sides that differ only in
// line endings produce identical lines. The returned array is shared and must not be modified.
export const getLines = (content: string): readonly string[] => {
  const cachedIndex = cachedContents.indexOf(content)
  if (cachedIndex !== -1) {
    return cachedLines[cachedIndex]
  }
  const lines = splitLines(content)
  if (cachedContents.length >= MaxCacheSize) {
    cachedContents.shift()
    cachedLines.shift()
  }
  cachedContents.push(content)
  cachedLines.push(lines)
  return lines
}
