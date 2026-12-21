import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-deleted-row-read-only'

// Deleted rows in inline mode belong to the original file, which is read-only. A click on a deleted row
// places the cursor on the next line of the modified file, so typing never changes the deleted text.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-inline-deleted-row.txt`, 'old\nkeep')
  await FileSystem.writeFile(`${tmpDir}/after-inline-deleted-row.txt`, 'keep')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-inline-deleted-row.txt`, `${tmpDir}/after-inline-deleted-row.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow')
  const deletedRows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Deletion')
  const cursor = Locator('.InlineDiffEditor .InlineDiffEditorContent .EditorCursorRight')
  const input = Locator('.InlineDiffEditor .DiffEditorInput')
  const insertedRows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Insertion')
  const firstRow = rows.nth(0)
  const firstDeletedRow = deletedRows.nth(0)
  await expect(rows).toHaveCount(2)
  await expect(firstRow).toHaveText('old')
  await expect(deletedRows).toHaveCount(1)

  // The first row is the deleted line 'old'.
  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()
  // The cursor is drawn on the unchanged row 'keep', not on the deleted row.
  await expect(cursor).toHaveCSS('top', '20px')

  await input.type('X')

  await expect(firstDeletedRow).toHaveText('old')
  await expect(insertedRows).toHaveText('keepX')
  await FileSystem.shouldHaveFile(`${tmpDir}/before-inline-deleted-row.txt`, 'old\nkeep')
}
