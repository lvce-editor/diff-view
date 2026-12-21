import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { restoreByteOrderMark } from '../ByteOrderMark/ByteOrderMark.ts'
import { getOptional } from '../DiffViewStates/DiffViewStates.ts'
import { normalizeLineEndings } from '../NormalizeLineEndings/NormalizeLineEndings.ts'
import { notifyModifiedStatus } from '../NotifyModifiedStatus/NotifyModifiedStatus.ts'
import { restoreLineEndings } from '../RestoreLineEndings/RestoreLineEndings.ts'
import { canWriteFile, writeFile } from '../WriteFile/WriteFile.ts'

const toFileContent = (content: string, lineEnding: string, byteOrderMark: boolean): string => {
  return restoreByteOrderMark(restoreLineEndings(normalizeLineEndings(content), lineEnding), byteOrderMark)
}

/**
Writes the modified (right) side to its uri with the file's original line endings and byte order mark. Edits that
arrive while the file is being written keep the tab dirty, because the content on disk is then
older than the content in the diff view.
*/
export const save = async (context: AsyncCommandContext<DiffViewState>): Promise<void> => {
  const { byteOrderMarkRight, contentRight, id, lineEndingRight, modified, uriRight } = context.getState()
  if (!modified || !canWriteFile(uriRight)) {
    return
  }
  await writeFile(uriRight, toFileContent(contentRight, lineEndingRight, byteOrderMarkRight))
  let wasModified: boolean = modified
  const update = { applied: false }
  const saved = await context.updateState((latest) => {
    update.applied = true
    wasModified = latest.modified
    if (latest.uriRight !== uriRight) {
      return latest
    }
    return {
      ...latest,
      modified: latest.contentRight !== contentRight,
      savedContentRight: contentRight,
    }
  })
  if (update.applied) {
    await notifyModifiedStatus(wasModified, saved)
    return
  }
  // Writing the file can make the editor group reload this diff view from disk while the
  // write is pending. The reloaded state replaces the one this command updates, so report the
  // reloaded state instead; otherwise the tab would keep its dirty marker after the save.
  const reloaded = getOptional(id)?.newState
  if (reloaded && reloaded.uriRight === uriRight) {
    await notifyModifiedStatus(wasModified, reloaded)
  }
}
