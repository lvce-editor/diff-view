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
