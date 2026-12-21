import type { ContextMenuSide } from '../ContextMenuSide/ContextMenuSide.ts'
import type * as MenuEntryId from '../MenuEntryId/MenuEntryId.ts'

interface ContextMenuPropsBase {
  readonly menuId: number
}

interface ContextMenuPropsDiff extends ContextMenuPropsBase {
  readonly menuId: typeof MenuEntryId.Diff
  readonly side: ContextMenuSide
}

export type ContextMenuProps = ContextMenuPropsDiff
