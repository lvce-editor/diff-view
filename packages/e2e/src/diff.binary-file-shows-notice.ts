import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.binary-file-shows-notice'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // Both sides contain a NUL character near the start, like a PNG header, so neither is diffed as text.
  await FileSystem.writeFile(`${tmpDir}/before.bin`, 'PNG\0\0\0\rIHDR before')
  await FileSystem.writeFile(`${tmpDir}/after.bin`, 'PNG\0\0\0\rIHDR after')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.bin`, `${tmpDir}/after.bin`)

  const notice = Locator('.DiffComputationNotice')
  const message = Locator('.DiffComputationNoticeMessage')
  const openFile = Locator('.DiffComputationNoticeButton')
  const editorRows = Locator('.EditorRow')
  const inlineEditor = Locator('.InlineDiffEditor')
  const contentLeft = Locator('.DiffEditorContentLeft')
  const contentRight = Locator('.DiffEditorContentRight')
  await expect(notice).toHaveCount(1)
  await expect(message).toHaveText('Binary files differ')
  await expect(openFile).toHaveText('Open File')
  await expect(contentLeft).toHaveCount(0)
  await expect(contentRight).toHaveCount(0)
  await expect(editorRows).toHaveCount(0)

  await DiffView.setDiffMode('inline')

  await expect(message).toHaveText('Binary files differ')
  await expect(openFile).toHaveText('Open File')
  await expect(inlineEditor).toHaveCount(0)
  await expect(editorRows).toHaveCount(0)
}
