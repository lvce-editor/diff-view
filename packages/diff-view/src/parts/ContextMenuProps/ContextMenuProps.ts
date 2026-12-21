import type { ContextMenuSide } from '../ContextMenuSide/ContextMenuSide.ts'
import type * as MenuEntryId from '../MenuEntryId/MenuEntryId.ts'

interface ContextMenuPropsBase {
  readonly menuId: number
}

interface ContextMenuPropsDiff extends ContextMenuPropsBase {
  readonly menuId: typeof MenuEntryId.Diff
  readonly side: ContextMenuSide
}

interface ContextMenuPropsMoreActions extends ContextMenuPropsBase {
  readonly menuId: typeof MenuEntryId.MoreActions
}

export type ContextMenuProps = ContextMenuPropsDiff | ContextMenuPropsMoreActions
