import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.line-endings'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-crlf.txt`, 'alpha\r\nbeta\r\ngamma\r\n')
  await FileSystem.writeFile(`${tmpDir}/after-lf.txt`, 'alpha\nbeta changed\ngamma\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-crlf.txt`, `${tmpDir}/after-lf.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .EditorRow')
  const rightRows = Locator('.DiffEditorContentRight .EditorRow')
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(leftRows).toHaveCount(4)
  await expect(rightRows).toHaveCount(4)
  await expect(deletedRows).toHaveCount(1)
  await expect(deletedRows).toHaveText('beta')
  await expect(insertedRows).toHaveCount(1)
  await expect(insertedRows).toHaveText('beta changed')

  // Mixed CRLF and LF line endings within one file.
  await FileSystem.writeFile(`${tmpDir}/before-mixed.txt`, 'one\r\ntwo\nthree\r\n')
  await FileSystem.writeFile(`${tmpDir}/after-mixed.txt`, 'one\r\ntwo changed\nthree\r\n')

  await DiffView.open(`${tmpDir}/before-mixed.txt`, `${tmpDir}/after-mixed.txt`)

  const leftThirdRow = leftRows.nth(2)
  await expect(deletedRows).toHaveText('two')
  await expect(leftRows).toHaveCount(4)
  await expect(rightRows).toHaveCount(4)
  await expect(deletedRows).toHaveCount(1)
  await expect(insertedRows).toHaveCount(1)
  await expect(insertedRows).toHaveText('two changed')
  await expect(leftThirdRow).toHaveText('three')

  await DiffView.setDiffMode('inline')

  const inlineRows = Locator('.InlineDiffEditor .EditorRow')
  const inlineDeletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(inlineRows).toHaveCount(5)
  await expect(inlineDeletedRows).toHaveCount(1)
  await expect(inlineDeletedRows).toHaveText('two')
  await expect(inlineInsertedRows).toHaveCount(1)
  await expect(inlineInsertedRows).toHaveText('two changed')
}
