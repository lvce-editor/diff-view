import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

// Side-by-side hit test: whether the point lies in the right (modified) pane.
export const isRightSideAt = (state: DiffViewState, clientX: number, clientY: number): boolean => {
  const { layout, leftWidth, x, y } = state
  if (layout === 'vertical') {
    return clientY >= y + leftWidth
  }
  return clientX >= x + leftWidth
}
