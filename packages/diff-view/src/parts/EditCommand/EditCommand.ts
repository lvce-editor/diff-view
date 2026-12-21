import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyProvisionalEdit } from '../ApplyProvisionalEdit/ApplyProvisionalEdit.ts'
import { scheduleEditDecorations } from '../EditDecorationScheduler/EditDecorationScheduler.ts'
import { notifyModifiedStatus } from '../NotifyModifiedStatus/NotifyModifiedStatus.ts'
import { revealCursorHorizontally } from '../RevealCursorHorizontally/RevealCursorHorizontally.ts'

export type TextEdit<Args extends readonly unknown[]> = (state: DiffViewState, ...args: Args) => DiffViewState

export type ScheduleEditDecorations = (context: AsyncCommandContext<DiffViewState>, edited: DiffViewState) => void

/**
Runs a text edit against the latest state, so edits that arrive while an
earlier re-diff is still running build on each other instead of on a stale
snapshot. The edit is shown right away with the rows and highlighting of the
previous diff moved to the edited lines. The re-diff and re-tokenization are
scheduled afterwards and only applied when no newer edit has happened in the
meantime, so the command (and the render that follows it) does not wait for them.
*/
export const runEditCommandWith = async <Args extends readonly unknown[]>(
  context: AsyncCommandContext<DiffViewState>,
  schedule: ScheduleEditDecorations,
  edit: TextEdit<Args>,
  ...args: Args
): Promise<void> => {
  const { editVersion } = context.getState()
  let wasModified = false
  const edited = await context.updateState((state) => {
    const { modified } = state
    wasModified = modified
    const nextState = edit(state, ...args)
    // Typing at the end of a long line keeps the cursor visible.
    return nextState === state ? state : applyProvisionalEdit(state, revealCursorHorizontally(nextState))
  })
  if (edited.editVersion === editVersion) {
    return
  }
  schedule(context, edited)
  await notifyModifiedStatus(wasModified, edited)
}

export const runEditCommand = <Args extends readonly unknown[]>(
  context: AsyncCommandContext<DiffViewState>,
  edit: TextEdit<Args>,
  ...args: Args
): Promise<void> => {
  return runEditCommandWith(context, scheduleEditDecorations, edit, ...args)
}
