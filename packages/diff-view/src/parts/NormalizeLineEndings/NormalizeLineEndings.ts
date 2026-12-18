const lineBreakPattern = /\r\n|\r/g

// Maps CRLF and lone CR line breaks to LF so that line diffing ignores line-ending differences.
export const normalizeLineEndings = (content: string): string => {
  return content.replaceAll(lineBreakPattern, '\n')
}
