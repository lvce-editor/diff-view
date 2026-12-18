import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { EditorTypography } from '../GetEditorTypography/GetEditorTypography.ts'
import { measureCharWidth } from '../MeasureCharWidth/MeasureCharWidth.ts'

const isSameFont = (state: DiffViewState, typography: EditorTypography): boolean => {
  const { fontFamily, fontSize, letterSpacing } = state
  return fontFamily === typography.fontFamily && fontSize === typography.fontSize && letterSpacing === typography.letterSpacing
}

// Character width is only re-measured when a font property changes, so default rendering stays as it was.
// If measurement is unavailable, the previous width is kept.
export const applyEditorTypography = async (state: DiffViewState, typography: EditorTypography): Promise<DiffViewState> => {
  const nextState = {
    ...state,
    fontFamily: typography.fontFamily,
    fontSize: typography.fontSize,
    itemHeight: typography.lineHeight,
    letterSpacing: typography.letterSpacing,
  }
  if (isSameFont(state, typography)) {
    return nextState
  }
  const charWidth = await measureCharWidth(nextState)
  return charWidth === undefined ? nextState : { ...nextState, charWidth }
}
