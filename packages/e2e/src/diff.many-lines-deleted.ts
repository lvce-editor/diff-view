import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.many-lines-deleted'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const deletedLines = Array.from({ length: 30 }, (_, index) => `deleted line ${index + 1}`)

  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, deletedLines.join('\n'))
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, ``)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(deletedRows).toHaveCount(30)
  await expect(contentLeft).toContainText('deleted line 1')
  await expect(contentLeft).toContainText('deleted line 30')
  await expect(afterRows).toHaveText('')
}
