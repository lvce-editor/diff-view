import type { Layout } from '../DiffViewState/DiffViewState.ts'

export const HunkMarginWidth = 24

export const HunkMarginButtonWidth = 12

export const getHunkMarginWidth = (layout: Layout): number => {
  return layout === 'vertical' ? 0 : HunkMarginWidth
}
