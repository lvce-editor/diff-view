const crlfPattern = /\r\n/g
const lfPattern = /(?<!\r)\n/g
const crPattern = /\r(?!\n)/g

// Returns the line break used most often in content, so that saving a file with normalized line
// endings restores its original style. Content without line breaks is saved with LF.
export const getSaveLineEnding = (content: string): string => {
  const crlfCount = content.match(crlfPattern)?.length ?? 0
  const lfCount = content.match(lfPattern)?.length ?? 0
  const crCount = content.match(crPattern)?.length ?? 0
  if (crlfCount > lfCount && crlfCount >= crCount) {
    return '\r\n'
  }
  if (crCount > lfCount && crCount > crlfCount) {
    return '\r'
  }
  return '\n'
}
