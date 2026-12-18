import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import { getLineEnding } from '../GetLineEnding/GetLineEnding.ts'
import { normalizeLineEndings } from '../NormalizeLineEndings/NormalizeLineEndings.ts'

// Returns a notice only when the two sides match after line-ending normalization, differ in their
// raw text, and each side has a line ending that differs from the other. Mixed-to-Mixed shows nothing.
export const getLineEndingNotice = (contentLeft: string, contentRight: string): string => {
  if (contentLeft === contentRight || normalizeLineEndings(contentLeft) !== normalizeLineEndings(contentRight)) {
    return ''
  }
  const lineEndingLeft = getLineEnding(contentLeft)
  const lineEndingRight = getLineEnding(contentRight)
  if (!lineEndingLeft || !lineEndingRight || lineEndingLeft === lineEndingRight) {
    return ''
  }
  return DiffStrings.onlyLineEndingsDiffer(lineEndingLeft, lineEndingRight)
}
