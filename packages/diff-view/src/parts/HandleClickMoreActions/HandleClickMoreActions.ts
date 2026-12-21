import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import * as ContextMenu from '../ContextMenu/ContextMenu.ts'
import * as MenuEntryId from '../MenuEntryId/MenuEntryId.ts'

export const handleClickMoreActions = async (state: DiffViewState, clientX: number, clientY: number): Promise<DiffViewState> => {
  const { id } = state
  await ContextMenu.show2(id, MenuEntryId.MoreActions, clientX, clientY, {
    menuId: MenuEntryId.MoreActions,
  })
  return state
}
