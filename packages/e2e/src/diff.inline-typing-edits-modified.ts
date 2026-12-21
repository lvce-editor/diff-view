import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-typing-edits-modified'

// Typing in inline mode edits the modified file. The original side keeps its text, so the edited
// unchanged line turns into a deleted and an inserted row.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-inline-typing.txt`, 'one\ntwo\nthree')
  await FileSystem.writeFile(`${tmpDir}/after-inline-typing.txt`, 'one\n2\nthree')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-inline-typing.txt`, `${tmpDir}/after-inline-typing.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows')
  const deletedRows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Deletion')
  const insertedRows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Insertion')
  const input = Locator('.InlineDiffEditor .DiffEditorInput')
  const dirtyTab = Locator('.MainTabSelected.MainTabModified')
  const firstDeletedRow = deletedRows.nth(0)
  const firstInsertedRow = insertedRows.nth(0)
  const secondInsertedRow = insertedRows.nth(1)
  await expect(deletedRows).toHaveCount(1)
  await expect(insertedRows).toHaveCount(1)

  // A click right of the first row places the cursor at the end of the unchanged line 'one'.
  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()
  await input.type('!')

  await expect(firstInsertedRow).toHaveText('one!')
  await expect(firstDeletedRow).toHaveText('one')
  await expect(rows).toContainText('two')
  await expect(rows).toContainText('three')
  await expect(dirtyTab).toHaveCount(1)

  // Enter splits the modified line; the new line is part of the modified file too.
  await Command.execute('DiffView.insertLineBreak')
  await Command.execute('DiffView.handleBeforeInput', 'insertText', 'x')
  await expect(secondInsertedRow).toHaveText('x')

  await KeyBoard.press('Control+s')
  await expect(dirtyTab).toHaveCount(0)
  await FileSystem.shouldHaveFile(`${tmpDir}/after-inline-typing.txt`, 'one!\nx\n2\nthree')
  await FileSystem.shouldHaveFile(`${tmpDir}/before-inline-typing.txt`, 'one\ntwo\nthree')
}
