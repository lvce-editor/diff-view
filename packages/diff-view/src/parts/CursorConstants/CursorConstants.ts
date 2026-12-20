import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

export const GutterPaddingWidth = 28
export const RowPaddingLeft = 12
// The +/- indicator is an 11px glyph in its own fixed-width column, like the VS Code diff editor.
export const IndicatorColumnWidth = 16
export const IndicatorFontSize = 11

export const getCharWidth = (state: DiffViewState): number => {
  return state.charWidth
}
