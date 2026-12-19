import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { normalizeLineEndings } from '../NormalizeLineEndings/NormalizeLineEndings.ts'
import { notifyModifiedStatus } from '../NotifyModifiedStatus/NotifyModifiedStatus.ts'
import { restoreLineEndings } from '../RestoreLineEndings/RestoreLineEndings.ts'
import { canWriteFile, writeFile } from '../WriteFile/WriteFile.ts'

const toFileContent = (content: string, lineEnding: string): string => {
  return restoreLineEndings(normalizeLineEndings(content), lineEnding)
}

/**
Writes the modified (right) side to its uri with the file's original line endings. Edits that
arrive while the file is being written keep the tab dirty, because the content on disk is then
older than the content in the diff view.
*/
export const save = async (context: AsyncCommandContext<DiffViewState>): Promise<void> => {
  const { contentRight, lineEndingRight, modified, uriRight } = context.getState()
  if (!modified || !canWriteFile(uriRight)) {
    return
  }
  await writeFile(uriRight, toFileContent(contentRight, lineEndingRight))
  let wasModified: boolean = modified
  const saved = await context.updateState((latest) => {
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
  await notifyModifiedStatus(wasModified, saved)
}
