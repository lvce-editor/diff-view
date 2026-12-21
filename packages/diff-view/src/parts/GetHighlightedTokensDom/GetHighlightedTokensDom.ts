import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleLineToken } from '../VisibleLine/VisibleLine.ts'
import { getTokenDom } from '../GetVisibleLinesDom/GetTokenDom/GetTokenDom.ts'

export interface HighlightRange {
  readonly className: string
  readonly end: number
  readonly start: number
}

export interface HighlightedTokensDom {
  readonly childCount: number
  readonly dom: readonly VirtualDomNode[]
}

interface Segment {
  // Index into ranges, or -1 outside of every range.
  readonly rangeIndex: number
  readonly token: VisibleLineToken
}

const getRangeIndexAt = (ranges: readonly HighlightRange[], offset: number): number => {
  return ranges.findIndex((range) => range.start <= offset && offset < range.end)
}

const getNextBoundary = (ranges: readonly HighlightRange[], offset: number, tokenEnd: number): number => {
  let boundary = tokenEnd
  for (const range of ranges) {
    if (range.start > offset && range.start < boundary) {
      boundary = range.start
    }
    if (range.end > offset && range.end < boundary) {
      boundary = range.end
    }
  }
  return boundary
}

const getTokenSegments = (token: VisibleLineToken, tokenStart: number, ranges: readonly HighlightRange[]): readonly Segment[] => {
  const tokenEnd = tokenStart + token.text.length
  const segments: Segment[] = []
  let offset = tokenStart
  while (offset < tokenEnd) {
    const boundary = getNextBoundary(ranges, offset, tokenEnd)
    segments.push({
      rangeIndex: getRangeIndexAt(ranges, offset),
      token: {
        text: token.text.slice(offset - tokenStart, boundary - tokenStart),
        type: token.type,
      },
    })
    offset = boundary
  }
  return segments
}

const getSegments = (tokens: readonly VisibleLineToken[], ranges: readonly HighlightRange[]): readonly Segment[] => {
  const segments: Segment[] = []
  let tokenStart = 0
  for (const token of tokens) {
    segments.push(...getTokenSegments(token, tokenStart, ranges))
    tokenStart += token.text.length
  }
  return segments
}

const getGroupEnd = (segments: readonly Segment[], start: number): number => {
  const { rangeIndex } = segments[start]
  let end = start + 1
  while (rangeIndex !== -1 && end < segments.length && segments[end].rangeIndex === rangeIndex) {
    end++
  }
  return end
}

// Each highlight range becomes one wrapper span, even when it spans several syntax or diff tokens.
// Ranges are sorted, non-overlapping character offsets into the concatenated token text.
export const getHighlightedTokensDom = (tokens: readonly VisibleLineToken[], ranges: readonly HighlightRange[] = []): HighlightedTokensDom => {
  if (ranges.length === 0) {
    return {
      childCount: tokens.length,
      dom: tokens.flatMap(getTokenDom),
    }
  }
  const segments = getSegments(tokens, ranges)
  const dom: VirtualDomNode[] = []
  let childCount = 0
  let index = 0
  while (index < segments.length) {
    const end = getGroupEnd(segments, index)
    const { rangeIndex } = segments[index]
    const groupTokens = segments.slice(index, end).map((segment) => segment.token)
    if (rangeIndex === -1) {
      dom.push(...groupTokens.flatMap(getTokenDom))
    } else {
      dom.push(
        {
          childCount: groupTokens.length,
          className: ranges[rangeIndex].className,
          type: VirtualDomElements.Span,
        },
        ...groupTokens.flatMap(getTokenDom),
      )
    }
    childCount += rangeIndex === -1 ? groupTokens.length : 1
    index = end
  }
  return { childCount, dom }
}
