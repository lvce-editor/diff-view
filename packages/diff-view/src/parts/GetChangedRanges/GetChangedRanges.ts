import type { CharacterRange } from '../CharacterRange/CharacterRange.ts'

interface ChangedRangeState {
  readonly offset: number
  readonly rangeStart: number
}

interface FinishedRangeState {
  readonly ranges: readonly CharacterRange[]
  readonly rangeStart: number
}

const maxInlineDiffMatrixSize = 10_000

const getCommonPrefixLength = (chars: readonly string[], otherChars: readonly string[]): number => {
  const max = Math.min(chars.length, otherChars.length)
  let index = 0
  while (index < max && chars[index] === otherChars[index]) {
    index++
  }
  return index
}

const getCommonSuffixLength = (chars: readonly string[], otherChars: readonly string[], prefixLength: number): number => {
  const max = Math.min(chars.length, otherChars.length) - prefixLength
  let index = 0
  while (index < max && chars[chars.length - index - 1] === otherChars[otherChars.length - index - 1]) {
    index++
  }
  return index
}

const getCharacterOffset = (chars: readonly string[], endIndex: number): number => {
  let offset = 0
  for (let index = 0; index < endIndex; index++) {
    offset += chars[index].length
  }
  return offset
}

const getChangedRangesFallback = (chars: readonly string[], prefixLength: number, suffixLength: number): readonly CharacterRange[] => {
  const start = getCharacterOffset(chars, prefixLength)
  const end = getCharacterOffset(chars, chars.length - suffixLength)
  if (start === end) {
    return []
  }
  return [{ end, start }]
}

const getSubsequenceLengths = (diffChars: readonly string[], diffOtherChars: readonly string[]): readonly (readonly number[])[] => {
  const rowCount = diffChars.length + 1
  const columnCount = diffOtherChars.length + 1
  const lengths = Array.from({ length: rowCount }, (): number[] => Array(columnCount).fill(0))
  for (let row = diffChars.length - 1; row >= 0; row--) {
    for (let column = diffOtherChars.length - 1; column >= 0; column--) {
      lengths[row][column] =
        diffChars[row] === diffOtherChars[column] ? lengths[row + 1][column + 1] + 1 : Math.max(lengths[row + 1][column], lengths[row][column + 1])
    }
  }
  return lengths
}

const finishRange = (ranges: readonly CharacterRange[], rangeStart: number, offset: number): FinishedRangeState => {
  if (rangeStart !== -1 && rangeStart !== offset) {
    return {
      ranges: [...ranges, { end: offset, start: rangeStart }],
      rangeStart: -1,
    }
  }
  return {
    ranges,
    rangeStart: -1,
  }
}

const advanceDeletedCharacter = (rangeStart: number, offset: number, char: string): ChangedRangeState => {
  return {
    offset: offset + char.length,
    rangeStart: rangeStart === -1 ? offset : rangeStart,
  }
}

const getMatrixChangedRanges = (
  chars: readonly string[],
  diffChars: readonly string[],
  diffOtherChars: readonly string[],
  lengths: readonly (readonly number[])[],
  prefixLength: number,
): readonly CharacterRange[] => {
  let ranges: readonly CharacterRange[] = []
  let row = 0
  let column = 0
  let offset = getCharacterOffset(chars, prefixLength)
  let rangeStart = -1

  while (row < diffChars.length && column < diffOtherChars.length) {
    if (diffChars[row] === diffOtherChars[column]) {
      const finishedRangeState = finishRange(ranges, rangeStart, offset)
      ;({ ranges, rangeStart } = finishedRangeState)
      offset += diffChars[row].length
      row++
      column++
      continue
    }
    if (lengths[row + 1][column] >= lengths[row][column + 1]) {
      const state = advanceDeletedCharacter(rangeStart, offset, diffChars[row])
      ;({ offset, rangeStart } = state)
      row++
      continue
    }
    column++
  }

  while (row < diffChars.length) {
    const state = advanceDeletedCharacter(rangeStart, offset, diffChars[row])
    ;({ offset, rangeStart } = state)
    row++
  }

  return finishRange(ranges, rangeStart, offset).ranges
}

// UTF-16 offsets of the parts of text that differ from otherText. Lines are compared code point by code point,
// so a changed emoji is never split into surrogate halves.
export const getChangedRanges = (text: string, otherText: string): readonly CharacterRange[] => {
  if (text === otherText) {
    return []
  }
  const chars = [...text]
  const otherChars = [...otherText]
  const prefixLength = getCommonPrefixLength(chars, otherChars)
  const suffixLength = getCommonSuffixLength(chars, otherChars, prefixLength)
  const diffLength = chars.length - prefixLength - suffixLength
  if (diffLength <= 0) {
    return []
  }
  const otherDiffLength = otherChars.length - prefixLength - suffixLength
  if (diffLength * otherDiffLength > maxInlineDiffMatrixSize) {
    return getChangedRangesFallback(chars, prefixLength, suffixLength)
  }

  const diffChars = chars.slice(prefixLength, chars.length - suffixLength)
  const diffOtherChars = otherChars.slice(prefixLength, otherChars.length - suffixLength)
  const lengths = getSubsequenceLengths(diffChars, diffOtherChars)
  return getMatrixChangedRanges(chars, diffChars, diffOtherChars, lengths, prefixLength)
}
