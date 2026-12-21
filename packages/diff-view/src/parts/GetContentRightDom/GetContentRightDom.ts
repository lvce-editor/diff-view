import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { HighlightRange } from '../GetHighlightedTokensDom/GetHighlightedTokensDom.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'
import { defaultAllowedLinkSchemes } from '../AllowedLinkSchemes/AllowedLinkSchemes.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getContentDom } from '../GetContentDom/GetContentDom.ts'
import { getCursorDom } from '../GetCursorDom/GetCursorDom.ts'
import * as InputName from '../InputName/InputName.ts'

interface GetContentRightDomOptions {
  readonly allowedLinkSchemes?: readonly string[]
  readonly contentRight: string
  readonly editable?: boolean
  readonly errorCodeFrame?: string
  readonly errorMessage?: string
  readonly errorStack?: string
  readonly inlineChanges?: readonly InlineDiffChange[]
  readonly inputValue?: string
  readonly itemHeight?: number
  readonly lineNumbers?: boolean
  readonly maxLineY?: number
  readonly minLineY?: number
  readonly renderIndicators?: boolean
  readonly revertRows?: readonly (number | undefined)[]
  // Visual line counts of wrapped rows, indexed like visibleLines. Empty without word wrap.
  readonly rowLineCounts?: readonly number[]
  readonly searchRanges?: readonly (readonly HighlightRange[] | undefined)[]
  readonly secondaryCursorCount?: number
  readonly selectionEnd?: number
  readonly selectionStart?: number
  readonly tokenizedLines?: readonly TokenizedLine[]
  readonly totalLineCount?: number
  readonly visibleLines?: readonly VisibleLine[]
}

const diffEditorInputWrapperNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorInputWrapper,
  type: VirtualDomElements.Div,
}

const getInputWrapperDom = (inputValue: string, selectionStart = inputValue.length, selectionEnd = selectionStart): readonly VirtualDomNode[] => [
  diffEditorInputWrapperNode,
  {
    ariaLabel: DiffStrings.diffEditorModifiedSide(),
    childCount: 0,
    className: ClassNames.DiffEditorInput,
    name: InputName.DiffEditorInput,
    onInput: DomEventListenerFunctions.HandleInput,
    selectionEnd: selectionEnd,
    selectionStart: selectionStart,
    type: VirtualDomElements.TextArea,
    value: inputValue,
  },
]

export const getContentRightDom = ({
  allowedLinkSchemes = defaultAllowedLinkSchemes,
  contentRight,
  editable = false,
  errorCodeFrame = '',
  errorMessage = '',
  errorStack = '',
  inlineChanges = [],
  inputValue = '',
  itemHeight = 20,
  lineNumbers = true,
  maxLineY,
  minLineY = 0,
  renderIndicators = true,
  revertRows = [],
  rowLineCounts = [],
  searchRanges,
  secondaryCursorCount = 0,
  selectionEnd,
  selectionStart,
  tokenizedLines = [],
  totalLineCount,
  visibleLines = [],
}: GetContentRightDomOptions): readonly VirtualDomNode[] => {
  const resolvedTotalLineCount = totalLineCount ?? (contentRight ? contentRight.split('\n').length : 1)
  const resolvedMaxLineY = maxLineY ?? resolvedTotalLineCount

  const contentDom = getContentDom(
    ClassNames.DiffEditorContentRight,
    contentRight,
    errorMessage,
    errorCodeFrame,
    errorStack,
    allowedLinkSchemes,
    lineNumbers,
    resolvedTotalLineCount,
    minLineY,
    resolvedMaxLineY,
    inlineChanges,
    'right',
    tokenizedLines,
    visibleLines,
    itemHeight,
    revertRows,
    searchRanges,
    renderIndicators,
    rowLineCounts,
  )
  if (!editable || errorMessage) {
    const [content, ...rest] = contentDom
    return [
      {
        ...content,
        onClick: DomEventListenerFunctions.HandleClickRightSide,
        onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
      },
      ...rest,
    ]
  }
  const [content, ...rest] = contentDom
  const cursorDom = getCursorDom(secondaryCursorCount)
  return [
    {
      ...content,
      childCount: content.childCount + 2,
      onClick: DomEventListenerFunctions.HandleClickRightSide,
      onWheel: DomEventListenerFunctions.HandleHorizontalWheelRight,
    },
    ...rest,
    ...cursorDom,
    ...getInputWrapperDom(inputValue, selectionStart ?? inputValue.length, selectionEnd ?? selectionStart ?? inputValue.length),
  ]
}
