import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import { getVisibleInlineDiffRows } from '../GetVisibleInlineDiffRows/GetVisibleInlineDiffRows.ts'
import * as InlineDiffChangeType from '../InlineDiffChangeType/InlineDiffChangeType.ts'

// Resolved at render time from the --DiffOverview* variables declared in RenderCss,
// which read the theme's overview ruler colors and fall back to the built-in colors.
const AddedColor = 'var(--DiffOverviewInsertedForeground)'
const DeletedColor = 'var(--DiffOverviewRemovedForeground)'

type ScrollBarMarkerType = 'added' | 'deleted'

interface ScrollBarMarker {
  readonly color: string
  readonly end: number
  readonly start: number
  readonly type: ScrollBarMarkerType
}

const formatPercentage = (value: number): string => {
  return String(Number(value.toFixed(4)))
}

const getScrollBarMarkerType = (changeType: number | undefined): ScrollBarMarkerType | '' => {
  if (changeType === InlineDiffChangeType.Insertion) {
    return 'added'
  }
  if (changeType === InlineDiffChangeType.Deletion) {
    return 'deleted'
  }
  return ''
}

const getScrollBarMarkerColor = (type: ScrollBarMarkerType): string => {
  if (type === 'added') {
    return AddedColor
  }
  return DeletedColor
}

const getScrollBarMarkersForSide = (
  rows: ReturnType<typeof getVisibleInlineDiffRows>,
  side: 'left' | 'right',
  totalLineCount: number,
): readonly ScrollBarMarker[] => {
  const markers: ScrollBarMarker[] = []
  let start = 0
  let activeType: ScrollBarMarkerType | '' = ''

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index]
    const change = side === 'left' ? row.leftChange : row.rightChange
    const nextType = getScrollBarMarkerType(change?.type)

    if (nextType === activeType) {
      continue
    }

    if (activeType) {
      markers.push({
        color: getScrollBarMarkerColor(activeType),
        end: (index / totalLineCount) * 100,
        start: (start / totalLineCount) * 100,
        type: activeType,
      })
    }

    activeType = nextType
    start = index
  }

  if (activeType) {
    markers.push({
      color: getScrollBarMarkerColor(activeType),
      end: (rows.length / totalLineCount) * 100,
      start: (start / totalLineCount) * 100,
      type: activeType,
    })
  }

  return markers
}

// Deleted markers occupy the left half of the scroll bar and inserted markers the right half, like the VS Code overview ruler.
// Each layer uses the background shorthand so its own position and size travel with the gradient.
const getScrollBarMarkerColumn = (type: ScrollBarMarkerType): 'left' | 'right' => {
  if (type === 'added') {
    return 'right'
  }
  return 'left'
}

const getScrollBarMarkerBackgroundImage = ({ color, end, start, type }: ScrollBarMarker): string => {
  const formattedStart = formatPercentage(start)
  const formattedEnd = formatPercentage(end)
  const column = getScrollBarMarkerColumn(type)
  return `linear-gradient(to bottom, transparent ${formattedStart}%, ${color} ${formattedStart}%, ${color} ${formattedEnd}%, transparent ${formattedEnd}%) ${column} top / 50% 100% no-repeat`
}

export const getScrollBarBackgroundImage = (
  inlineChanges: readonly InlineDiffChange[],
  totalLineCount: number,
  hideUnchangedRegions = false,
): string => {
  if (totalLineCount === 0 || inlineChanges.length === 0) {
    return 'none'
  }

  const rows = getVisibleInlineDiffRows(inlineChanges, hideUnchangedRegions)
  const markers = [...getScrollBarMarkersForSide(rows, 'left', totalLineCount), ...getScrollBarMarkersForSide(rows, 'right', totalLineCount)]

  if (markers.length === 0) {
    return 'none'
  }

  return markers.map(getScrollBarMarkerBackgroundImage).join(', ')
}
