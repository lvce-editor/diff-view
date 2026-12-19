import type { ContextMenuSide } from '../ContextMenuSide/ContextMenuSide.ts'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as ContextMenu from '../ContextMenu/ContextMenu.ts'
import { isRightSideAt } from '../IsRightSideAt/IsRightSideAt.ts'
import * as MenuEntryId from '../MenuEntryId/MenuEntryId.ts'

// Inline mode shows a single pane that edits the modified file.
const getContextMenuSide = (state: DiffViewState, clientX: number, clientY: number): ContextMenuSide => {
  if (state.diffMode === 'inline' || isRightSideAt(state, clientX, clientY)) {
    return 'right'
  }
  return 'left'
}

export const handleContextMenu = async (state: DiffViewState, button: number, clientX: number, clientY: number): Promise<DiffViewState> => {
  const side = getContextMenuSide(state, clientX, clientY)
  await ContextMenu.show2(state.id, MenuEntryId.Diff, clientX, clientY, {
    menuId: MenuEntryId.Diff,
    side,
  })
  return state
}
