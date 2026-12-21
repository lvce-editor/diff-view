import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.line-endings-crlf-with-real-change'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\r\nbeta\r\ngamma\r\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta changed\ngamma\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const leftRows = Locator('.DiffEditorContentLeft .EditorRow')
  const unchangedLeftRow = leftRows.nth(0)
  await expect(deletedRows).toHaveCount(1)
  // Exact text: neither changed row may keep a trailing \r.
  await expect(deletedRows).toHaveText('beta')
  await expect(insertedRows).toHaveCount(1)
  await expect(insertedRows).toHaveText('beta changed')
  await expect(unchangedLeftRow).toHaveText('alpha')

  await DiffView.setDiffMode('inline')

  const inlineDeletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(inlineDeletedRows).toHaveCount(1)
  await expect(inlineDeletedRows).toHaveText('beta')
  await expect(inlineInsertedRows).toHaveCount(1)
  await expect(inlineInsertedRows).toHaveText('beta changed')
}
