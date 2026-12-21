import * as MenuEntryId from '../MenuEntryId/MenuEntryId.ts'

export const getMenuIds = (): readonly number[] => {
  return [MenuEntryId.Diff, MenuEntryId.MoreActions]
}
