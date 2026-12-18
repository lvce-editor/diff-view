export interface Hunk {
  // Index range of the hunk's changes in the inlineChanges array (end exclusive).
  readonly changeEnd: number
  readonly changeStart: number
  // Line ranges (end exclusive) on the original (left) and modified (right) side.
  // For a pure insertion the left range is empty; for a pure deletion the right range is empty.
  readonly leftEnd: number
  readonly leftStart: number
  readonly rightEnd: number
  readonly rightStart: number
}
