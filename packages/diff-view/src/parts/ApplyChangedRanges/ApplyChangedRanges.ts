import type { CharacterRange } from '../CharacterRange/CharacterRange.ts'
import type { VisibleLineToken } from '../VisibleLine/VisibleLine.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { mergeClassNames } from '../MergeClassNames/MergeClassNames.ts'

interface TokenSegmentState {
  readonly cursor: number
  readonly tokens: readonly VisibleLineToken[]
}

interface TokenRangeState {
  readonly cursor: number
  readonly nextRangeIndex: number
  readonly tokens: readonly VisibleLineToken[]
}

const mergeChangedClassName = (className: string, sideClassName: string): string => {
  const changedClassName = mergeClassNames(ClassNames.DiffTokenChanged, sideClassName)
  if (!className) {
    return changedClassName
  }
  return mergeClassNames(className, changedClassName)
}

const getTokenSlice = (token: VisibleLineToken, tokenStart: number, sliceStart: number, sliceEnd: number, type: string): VisibleLineToken => {
  return {
    text: token.text.slice(sliceStart - tokenStart, sliceEnd - tokenStart),
    type,
  }
}

const skipFinishedRanges = (ranges: readonly CharacterRange[], rangeIndex: number, tokenStart: number): number => {
  let nextRangeIndex = rangeIndex
  while (nextRangeIndex < ranges.length && ranges[nextRangeIndex].end <= tokenStart) {
    nextRangeIndex++
  }
  return nextRangeIndex
}

const applyRangeToToken = (
  token: VisibleLineToken,
  tokenStart: number,
  tokenEnd: number,
  range: CharacterRange,
  cursor: number,
  sideClassName: string,
): TokenSegmentState => {
  const changedStart = Math.max(range.start, tokenStart)
  const changedEnd = Math.min(range.end, tokenEnd)
  const tokens: VisibleLineToken[] = []
  if (cursor < changedStart) {
    tokens.push(getTokenSlice(token, tokenStart, cursor, changedStart, token.type))
  }
  if (changedStart < changedEnd) {
    tokens.push(getTokenSlice(token, tokenStart, changedStart, changedEnd, mergeChangedClassName(token.type, sideClassName)))
  }
  return {
    cursor: changedEnd,
    tokens,
  }
}

const applyRangesToToken = (
  token: VisibleLineToken,
  tokenStart: number,
  tokenEnd: number,
  rangeIndex: number,
  ranges: readonly CharacterRange[],
  sideClassName: string,
): TokenRangeState => {
  let cursor = tokenStart
  let nextRangeIndex = rangeIndex
  let tokens: readonly VisibleLineToken[] = []
  while (nextRangeIndex < ranges.length && ranges[nextRangeIndex].start < tokenEnd) {
    const range = ranges[nextRangeIndex]
    const tokenSegmentState = applyRangeToToken(token, tokenStart, tokenEnd, range, cursor, sideClassName)
    ;({ cursor } = tokenSegmentState)
    tokens = [...tokens, ...tokenSegmentState.tokens]
    if (range.end > tokenEnd) {
      return { cursor, nextRangeIndex, tokens }
    }
    nextRangeIndex++
  }
  return { cursor, nextRangeIndex, tokens }
}

export const applyChangedRanges = (
  tokens: readonly VisibleLineToken[],
  ranges: readonly CharacterRange[],
  sideClassName: string,
): readonly VisibleLineToken[] => {
  if (ranges.length === 0) {
    return tokens
  }
  const changedTokens: VisibleLineToken[] = []
  let tokenStart = 0
  let rangeIndex = 0

  for (const token of tokens) {
    const tokenEnd = tokenStart + token.text.length
    rangeIndex = skipFinishedRanges(ranges, rangeIndex, tokenStart)
    const { cursor, nextRangeIndex, tokens } = applyRangesToToken(token, tokenStart, tokenEnd, rangeIndex, ranges, sideClassName)
    changedTokens.push(...tokens)
    if (cursor < tokenEnd) {
      changedTokens.push(getTokenSlice(token, tokenStart, cursor, tokenEnd, token.type))
    }
    tokenStart = tokenEnd
    rangeIndex = nextRangeIndex
  }

  return changedTokens.filter((token) => token.text.length > 0)
}
