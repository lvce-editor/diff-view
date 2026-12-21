import type { DiffMode } from '../DiffViewState/DiffViewState.ts'

// Matches VS Code's diffEditor.renderSideBySideInlineBreakpoint.
export const inlineDiffModeBreakpoint = 900

const diffPrefix = 'diff://'

export const getInitialDiffMode = (uri: string, width: number, diffMode: DiffMode): DiffMode => {
  if (!uri.startsWith(diffPrefix) || width <= 0 || width >= inlineDiffModeBreakpoint) {
    return diffMode
  }
  return 'inline'
}

// Mode a diff:// view should use at this width when the user has not chosen one.
export const getResponsiveDiffMode = (uri: string, width: number, diffMode: DiffMode): DiffMode => {
  if (!uri.startsWith(diffPrefix) || width <= 0) {
    return diffMode
  }
  return width < inlineDiffModeBreakpoint ? 'inline' : 'side-by-side'
}
