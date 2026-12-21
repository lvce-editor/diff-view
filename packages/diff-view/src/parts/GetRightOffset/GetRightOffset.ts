import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'

/**
Returns the offset of the right cursor in contentRight, clamped to the content.
*/
export const getRightOffset = (state: DiffViewState): number => {
  const { contentRight, rightEditor } = state
  const lines = contentRight.split('\n')
  const cursorRow = Math.max(0, Math.min(rightEditor.cursorRowIndex, lines.length - 1))
  const cursorColumn = Math.max(0, Math.min(rightEditor.cursorColumnIndex, lines[cursorRow].length))
  let offset = 0
  for (let i = 0; i < cursorRow; i++) {
    offset += lines[i].length + 1
  }
  return offset + cursorColumn
}
