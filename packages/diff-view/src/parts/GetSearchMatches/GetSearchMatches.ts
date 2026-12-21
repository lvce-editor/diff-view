import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { SearchMatch, SearchSide } from '../SearchMatch/SearchMatch.ts'
import { createSearchRegExp, findMatchesInText } from '../FindMatchesInText/FindMatchesInText.ts'
import { getInlineDiffRows } from '../GetInlineDiffRows/GetInlineDiffRows.ts'
import { getLines } from '../GetLines/GetLines.ts'
import { getVisibleInlineDiffRows } from '../GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'
import { InlineDiffRowType } from '../InlineDiffRowType/InlineDiffRowType.ts'

interface DisplayRow {
  readonly left: number | null
  readonly right: number | null
}

const isInlineSearch = (state: DiffViewState): boolean => {
  const { diffMode, errorLeftMessage, errorRightMessage, renderModeLeft, renderModeRight } = state
  return diffMode === 'inline' && renderModeLeft === 'text' && renderModeRight === 'text' && !errorLeftMessage && !errorRightMessage
}

const textInlineRowTypes: readonly string[] = [InlineDiffRowType.Context, InlineDiffRowType.Deletion, InlineDiffRowType.Insertion]

const isTextInlineRow = (type: string): boolean => {
  return textInlineRowTypes.includes(type)
}

const getInlineSearchMatches = (state: DiffViewState, regExp: RegExp): readonly SearchMatch[] => {
  const { contentLeft, contentRight, hideUnchangedRegions } = state
  const rows = getInlineDiffRows(contentLeft, contentRight, hideUnchangedRegions)
  const matches: SearchMatch[] = []
  for (let row = 0; row < rows.length; row++) {
    const { text, type } = rows[row]
    if (!isTextInlineRow(type)) {
      continue
    }
    const ranges = findMatchesInText(text, regExp)
    for (const range of ranges) {
      matches.push({ ...range, row, side: 'inline' })
    }
  }
  return matches
}

// Mirrors the display rows produced by getVisibleLines for side-by-side mode.
const getSideBySideDisplayRows = (state: DiffViewState, leftLineCount: number, rightLineCount: number): readonly DisplayRow[] => {
  const { hideUnchangedRegions, inlineChanges } = state
  if (inlineChanges.length === 0) {
    return Array.from({ length: Math.max(leftLineCount, rightLineCount) }, (_, index) => ({
      left: index < leftLineCount ? index : null,
      right: index < rightLineCount ? index : null,
    }))
  }
  return getVisibleInlineDiffRows(inlineChanges, hideUnchangedRegions).map((row) => ({
    left: row.leftChange?.leftIndex ?? null,
    right: row.rightChange?.rightIndex ?? null,
  }))
}

const isSearchableSide = (renderMode: string, errorMessage: string): boolean => {
  return renderMode === 'text' && !errorMessage
}

const getLineMatches = (
  lines: readonly string[],
  lineIndex: number | null,
  row: number,
  side: SearchSide,
  regExp: RegExp,
): readonly SearchMatch[] => {
  if (lineIndex === null || lineIndex < 0 || lineIndex >= lines.length) {
    return []
  }
  return findMatchesInText(lines[lineIndex], regExp).map((range) => ({ ...range, row, side }))
}

const getSideBySideSearchMatches = (state: DiffViewState, regExp: RegExp): readonly SearchMatch[] => {
  const { contentLeft, contentRight, errorLeftMessage, errorRightMessage, renderModeLeft, renderModeRight } = state
  const leftLines = isSearchableSide(renderModeLeft, errorLeftMessage) ? getLines(contentLeft) : []
  const rightLines = isSearchableSide(renderModeRight, errorRightMessage) ? getLines(contentRight) : []
  const displayRows = getSideBySideDisplayRows(state, leftLines.length, rightLines.length)
  const matches: SearchMatch[] = []
  for (let row = 0; row < displayRows.length; row++) {
    const displayRow = displayRows[row]
    matches.push(
      ...getLineMatches(leftLines, displayRow.left, row, 'left', regExp),
      ...getLineMatches(rightLines, displayRow.right, row, 'right', regExp),
    )
  }
  return matches
}

interface SearchMatchesCache {
  matches: readonly SearchMatch[]
  state: DiffViewState | undefined
}

const cache: SearchMatchesCache = {
  matches: [],
  state: undefined,
}

const isSameSearchState = (a: DiffViewState, b: DiffViewState): boolean => {
  return (
    a.contentLeft === b.contentLeft &&
    a.contentRight === b.contentRight &&
    a.diffMode === b.diffMode &&
    a.errorLeftMessage === b.errorLeftMessage &&
    a.errorRightMessage === b.errorRightMessage &&
    a.hideUnchangedRegions === b.hideUnchangedRegions &&
    a.inlineChanges === b.inlineChanges &&
    a.renderModeLeft === b.renderModeLeft &&
    a.renderModeRight === b.renderModeRight &&
    a.searchQuery === b.searchQuery &&
    a.searchVisible === b.searchVisible
  )
}

const computeSearchMatches = (state: DiffViewState): readonly SearchMatch[] => {
  const { searchQuery, searchVisible } = state
  const regExp = searchVisible ? createSearchRegExp(searchQuery) : undefined
  if (!regExp) {
    return []
  }
  if (isInlineSearch(state)) {
    return getInlineSearchMatches(state, regExp)
  }
  return getSideBySideSearchMatches(state, regExp)
}

const noMatches: readonly SearchMatch[] = []

// Matches are ordered by display row, then left before right, then by column.
// Rendering asks for them several times per update, so the last result is reused.
export const getSearchMatches = (state: DiffViewState): readonly SearchMatch[] => {
  const { diffNotice } = state
  // A stopped diff shows no rows to search, and its content can be too large to lay out.
  if (diffNotice) {
    return noMatches
  }
  if (cache.state && isSameSearchState(cache.state, state)) {
    return cache.matches
  }
  cache.matches = computeSearchMatches(state)
  cache.state = state
  return cache.matches
}
