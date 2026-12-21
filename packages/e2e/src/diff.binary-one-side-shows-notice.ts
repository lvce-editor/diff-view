import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.binary-one-side-shows-notice'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // Only the modified side is binary, so the text side alone must not produce a text diff.
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'plain text\nsecond line')
  await FileSystem.writeFile(`${tmpDir}/after.bin`, 'binary\0content')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.bin`)

  const notice = Locator('.DiffComputationNotice')
  const message = Locator('.DiffComputationNoticeMessage')
  const openFile = Locator('.DiffComputationNoticeButton')
  const contentLeft = Locator('.DiffEditorContentLeft')
  const contentRight = Locator('.DiffEditorContentRight')
  const editorRows = Locator('.EditorRow')
  const inlineEditor = Locator('.InlineDiffEditor')
  await expect(notice).toHaveCount(1)
  await expect(message).toHaveText('Binary files differ')
  await expect(openFile).toHaveText('Open File')
  await expect(contentLeft).toHaveCount(0)
  await expect(contentRight).toHaveCount(0)
  await expect(editorRows).toHaveCount(0)

  await DiffView.setDiffMode('inline')

  await expect(message).toHaveText('Binary files differ')
  await expect(inlineEditor).toHaveCount(0)
  await expect(editorRows).toHaveCount(0)
}
