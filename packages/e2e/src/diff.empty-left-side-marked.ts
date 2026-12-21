import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.empty-left-side-marked'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, '')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'added\n')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'side-by-side')

  // Like VS Code, the one empty line of the empty side is deleted, and every line of the other side, including the
  // empty line after its last newline, is inserted.
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const leftIndicators = Locator('.DiffEditorContentLeft .DiffEditorLineNumberIndicator')
  const rightIndicators = Locator('.DiffEditorContentRight .DiffEditorLineNumberIndicator')
  await expect(deletedRows).toHaveCount(1)
  await expect(insertedRows).toHaveCount(2)
  const firstInsertedRow = insertedRows.nth(0)
  await expect(firstInsertedRow).toHaveText('added')
  await expect(leftIndicators).toHaveCount(1)
  await expect(leftIndicators).toHaveText('−')
  await expect(rightIndicators).toHaveCount(2)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineDeletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(inlineDeletedRows).toHaveCount(1)
  await expect(inlineInsertedRows).toHaveCount(2)
  const firstInlineInsertedRow = inlineInsertedRows.nth(0)
  await expect(firstInlineInsertedRow).toHaveText('added')
}
