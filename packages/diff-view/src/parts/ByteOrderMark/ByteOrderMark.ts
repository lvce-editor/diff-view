// cspell:ignore FEFF
// U+FEFF at the start of a UTF-8 file is the byte order mark. Editors hide it, so it is removed
// before diffing and display and re-added when the file is saved.
const byteOrderMark = '\u{FEFF}'

export const hasByteOrderMark = (content: string): boolean => {
  return content.startsWith(byteOrderMark)
}

export const stripByteOrderMark = (content: string): string => {
  return hasByteOrderMark(content) ? content.slice(byteOrderMark.length) : content
}

export const restoreByteOrderMark = (content: string, bom: boolean): string => {
  return bom ? byteOrderMark + content : content
}
