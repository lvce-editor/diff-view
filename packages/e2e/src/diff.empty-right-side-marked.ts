import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.empty-right-side-marked'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'removed\n')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, '')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'side-by-side')

  // Like VS Code, every line of the other side, including the empty line after its last newline, is deleted, and the
  // one empty line of the empty side is inserted.
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const leftIndicators = Locator('.DiffEditorContentLeft .DiffEditorLineNumberIndicator')
  const rightIndicators = Locator('.DiffEditorContentRight .DiffEditorLineNumberIndicator')
  await expect(deletedRows).toHaveCount(2)
  const firstDeletedRow = deletedRows.nth(0)
  await expect(firstDeletedRow).toHaveText('removed')
  await expect(insertedRows).toHaveCount(1)
  await expect(leftIndicators).toHaveCount(2)
  await expect(rightIndicators).toHaveCount(1)
  await expect(rightIndicators).toHaveText('+')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineDeletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(inlineDeletedRows).toHaveCount(2)
  const firstInlineDeletedRow = inlineDeletedRows.nth(0)
  await expect(firstInlineDeletedRow).toHaveText('removed')
  await expect(inlineInsertedRows).toHaveCount(1)
}
