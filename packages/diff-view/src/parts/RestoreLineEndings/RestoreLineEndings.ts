// Converts LF-normalized content back to the given line break, the inverse of normalizeLineEndings
// for content that used a single line ending.
export const restoreLineEndings = (content: string, lineEnding: string): string => {
  return lineEnding === '\n' ? content : content.split('\n').join(lineEnding)
}
