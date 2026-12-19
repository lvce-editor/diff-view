const lineBreakPattern = /\r\n|\r|\n/

// Splits on CRLF, lone CR and LF, so that no row keeps a trailing \r and sides that differ only in
// line endings produce identical lines.
export const getLines = (content: string): readonly string[] => {
  return content ? content.split(lineBreakPattern) : ['']
}
