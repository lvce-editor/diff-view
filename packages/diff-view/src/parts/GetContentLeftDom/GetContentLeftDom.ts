import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import { defaultAllowedLinkSchemes } from '../AllowedLinkSchemes/AllowedLinkSchemes.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getContentDom } from '../GetContentDom/GetContentDom.ts'
import { getSelectionsDom } from '../GetCursorDom/GetCursorDom.ts'

interface GetContentLeftDomOptions {
  readonly allowedLinkSchemes?: readonly string[]
  readonly contentLeft: string
  readonly errorCodeFrame?: string
  readonly errorMessage?: string
  readonly errorStack?: string
  readonly inlineChanges?: readonly InlineDiffChange[]
  readonly itemHeight?: number
  readonly lineNumbers?: boolean
  readonly maxLineY?: number
  readonly minLineY?: number
  readonly renderIndicators?: boolean
  // Visual line counts of wrapped rows, indexed like visibleLines. Empty without word wrap.
  readonly rowLineCounts?: readonly number[]
  readonly searchRanges?: readonly (readonly HighlightRange[] | undefined)[]
  readonly selectionRectCount?: number
  readonly tokenizedLines?: readonly TokenizedLine[]
  readonly totalLineCount?: number
  readonly visibleLines?: readonly VisibleLine[]
}

export const getContentLeftDom = ({
  allowedLinkSchemes = defaultAllowedLinkSchemes,
  contentLeft,
  errorCodeFrame = '',
  errorMessage = '',
  errorStack = '',
  inlineChanges = [],
  itemHeight = 20,
  lineNumbers = true,
  maxLineY,
  minLineY = 0,
  renderIndicators = true,
  rowLineCounts = [],
  searchRanges,
  selectionRectCount = 0,
  tokenizedLines = [],
  totalLineCount,
  visibleLines = [],
}: GetContentLeftDomOptions): readonly VirtualDomNode[] => {
  const resolvedTotalLineCount = totalLineCount ?? (contentLeft ? contentLeft.split('\n').length : 1)
  const resolvedMaxLineY = maxLineY ?? resolvedTotalLineCount

  const [content, ...rest] = getContentDom(
    ClassNames.DiffEditorContentLeft,
    contentLeft,
    errorMessage,
    errorCodeFrame,
    errorStack,
    allowedLinkSchemes,
    lineNumbers,
    resolvedTotalLineCount,
    minLineY,
    resolvedMaxLineY,
    inlineChanges,
    'left',
    tokenizedLines,
    visibleLines,
    itemHeight,
    [],
    searchRanges,
    renderIndicators,
    rowLineCounts,
  )
  if (errorMessage) {
    return [
      {
        ...content,
        onPointerDown: DomEventListenerFunctions.HandleClickLeftSide,
        onWheel: DomEventListenerFunctions.HandleHorizontalWheelLeft,
      },
      ...rest,
    ]
  }
  const selectionsDom = getSelectionsDom(selectionRectCount)
  return [
    {
      ...content,
      childCount: content.childCount + (selectionsDom.length > 0 ? 1 : 0),
      onDblClick: DomEventListenerFunctions.HandleWordDoubleClickLeft,
      onPointerDown: DomEventListenerFunctions.HandleClickLeftSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelLeft,
      // Focusable, so the read-only original side can take Ctrl+A and Ctrl+C.
      tabIndex: -1,
    },
    ...rest,
    ...selectionsDom,
  ]
}
