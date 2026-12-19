import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import { getMenuEntries } from '../GetMenuEntries/GetMenuEntries.ts'

export const getMenuEntries2 = (state: DiffViewState): readonly MenuEntry[] => {
  return getMenuEntries(state)
}
