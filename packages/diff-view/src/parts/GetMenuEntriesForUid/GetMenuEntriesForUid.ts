import type { ContextMenuProps } from '../ContextMenuProps/ContextMenuProps.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import { createDefaultState } from '../CreateDefaultState/CreateDefaultState.ts'
import { getOptional } from '../DiffViewStates/DiffViewStates.ts'
import { getMenuEntries } from '../GetMenuEntries/GetMenuEntries.ts'
import { getMoreActionsMenuEntries } from '../GetMoreActionsMenuEntries/GetMoreActionsMenuEntries.ts'
import * as MenuEntryId from '../MenuEntryId/MenuEntryId.ts'

// The host requests the entries with the view uid and the props passed to ContextMenu.show2.
export const getMenuEntriesForUid = (uid: number, props?: ContextMenuProps): readonly MenuEntry[] => {
  const state = getOptional(uid)?.newState ?? createDefaultState()
  if (props?.menuId === MenuEntryId.MoreActions) {
    return getMoreActionsMenuEntries(state)
  }
  return getMenuEntries(state, props?.side)
}
