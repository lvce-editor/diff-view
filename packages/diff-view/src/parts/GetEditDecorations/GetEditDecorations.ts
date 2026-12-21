import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import { getInlineDiffState } from '../GetInlineDiffState/GetInlineDiffState.ts'
import { loadSyntaxHighlightingRight } from '../LoadSyntaxHighlighting/LoadSyntaxHighlighting.ts'

export interface EditDecorations {
  readonly inlineChanges: readonly InlineDiffChange[]
  readonly languageIdLeft: string
  readonly languageIdRight: string
  readonly tokenizedLinesLeft: readonly TokenizedLine[]
  readonly tokenizedLinesRight: readonly TokenizedLine[]
  readonly totalLineCount: number
}

/**
Re-diffs both sides and re-tokenizes the edited (right) side. The original side is not edited,
so it keeps its tokens; applyEditDecorations drops the result if the original side changed meanwhile.
*/
export const getEditDecorations = async (state: DiffViewState): Promise<EditDecorations> => {
  const {
    assetDir,
    contentLeft,
    contentRight,
    diffMode,
    errorLeftMessage,
    hideUnchangedRegions,
    languageIdLeft,
    platform,
    renderModeLeft,
    tokenizedLinesLeft,
    totalLineCountLeft,
    totalLineCountRight,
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
    loadSyntaxHighlightingRight(contentRight, uriRight, platform, assetDir),
  ])
  return {
    inlineChanges,
    languageIdLeft,
    languageIdRight: syntaxHighlightingState.languageIdRight,
    tokenizedLinesLeft,
    tokenizedLinesRight: syntaxHighlightingState.tokenizedLinesRight,
    totalLineCount,
  }
}
