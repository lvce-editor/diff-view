import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import { getInlineDiffState } from '../GetInlineDiffState/GetInlineDiffState.ts'
import { loadSyntaxHighlighting } from '../LoadSyntaxHighlighting/LoadSyntaxHighlighting.ts'

export interface EditDecorations {
  readonly inlineChanges: readonly InlineDiffChange[]
  readonly languageIdLeft: string
  readonly languageIdRight: string
  readonly tokenizedLinesLeft: readonly TokenizedLine[]
  readonly tokenizedLinesRight: readonly TokenizedLine[]
  readonly totalLineCount: number
}

export const getEditDecorations = async (state: DiffViewState): Promise<EditDecorations> => {
  const {
    assetDir,
    contentLeft,
    contentRight,
    diffMode,
    errorLeftMessage,
    hideUnchangedRegions,
    platform,
    renderModeLeft,
    totalLineCountLeft,
    totalLineCountRight,
    uriLeft,
    uriRight,
  } = state
  const canComputeInlineDiff = renderModeLeft === 'text' && !errorLeftMessage
  const [{ inlineChanges, totalLineCount }, syntaxHighlightingState] = await Promise.all([
    canComputeInlineDiff
      ? getInlineDiffState(contentLeft, contentRight, diffMode, hideUnchangedRegions)
      : {
          inlineChanges: [],
          totalLineCount: Math.max(totalLineCountLeft, totalLineCountRight),
        },
    loadSyntaxHighlighting(contentLeft, contentRight, uriLeft, uriRight, platform, assetDir),
  ])
  return {
    inlineChanges,
    languageIdLeft: syntaxHighlightingState.languageIdLeft,
    languageIdRight: syntaxHighlightingState.languageIdRight,
    tokenizedLinesLeft: syntaxHighlightingState.tokenizedLinesLeft,
    tokenizedLinesRight: syntaxHighlightingState.tokenizedLinesRight,
    totalLineCount,
  }
}
