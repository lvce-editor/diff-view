import type { Layout } from '../DiffViewState/DiffViewState.ts'

// Width of the column between the panes that holds each hunk's Revert and Stage buttons.
export const HunkMarginWidth = 24

// Button width inside the margin. Revert sits on the left half and Stage on the right half.
export const HunkMarginButtonWidth = 12

// The vertical layout stacks the panes, so it has no column between them and keeps the buttons in the rows.
export const getHunkMarginWidth = (layout: Layout): number => {
  return layout === 'vertical' ? 0 : HunkMarginWidth
}
