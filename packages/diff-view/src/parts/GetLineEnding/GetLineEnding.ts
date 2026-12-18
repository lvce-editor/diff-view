const crlfPattern = /\r\n/g
const lfPattern = /(?<!\r)\n/g
const crPattern = /\r(?!\n)/g

// Returns 'LF', 'CRLF' or 'CR' when content uses one line ending, 'Mixed' when it uses several,
// and '' when it has no line breaks.
export const getLineEnding = (content: string): string => {
  const crlfCount = content.match(crlfPattern)?.length ?? 0
  const lfCount = content.match(lfPattern)?.length ?? 0
  const crCount = content.match(crPattern)?.length ?? 0
  const kindCount = Number(crlfCount > 0) + Number(lfCount > 0) + Number(crCount > 0)
  if (kindCount === 0) {
    return ''
  }
  if (kindCount > 1) {
    return 'Mixed'
  }
  if (crlfCount > 0) {
    return 'CRLF'
  }
  return lfCount > 0 ? 'LF' : 'CR'
}
