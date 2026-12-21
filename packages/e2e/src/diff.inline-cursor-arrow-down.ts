import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-cursor-arrow-down'

// Inline mode has a cursor on the inserted and unchanged rows. ArrowDown moves it to the next line of the
// modified file, so the deleted row in between is skipped, like VS Code.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-inline-cursor-arrow-down.txt`, 'keep\nold\nend')
  await FileSystem.writeFile(`${tmpDir}/after-inline-cursor-arrow-down.txt`, 'keep\nnew\nend')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-inline-cursor-arrow-down.txt`, `${tmpDir}/after-inline-cursor-arrow-down.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow')
  const cursor = Locator('.InlineDiffEditor .InlineDiffEditorContent .EditorCursorRight')
  const input = Locator('.InlineDiffEditor .DiffEditorInput')
  const deletedRow = rows.nth(1)
  const insertedRow = rows.nth(2)
  await expect(rows).toHaveCount(4)
  await expect(deletedRow).toHaveText('old')
  await expect(insertedRow).toHaveText('new')

  // Clicking above the rows places the cursor on the first row, the unchanged line 'keep'.
  await DiffView.handleClickAt(0, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()
  await expect(cursor).toBeVisible()
  await expect(cursor).toHaveCSS('top', '0px')

  // Line 2 of the modified file is the inserted row 'new', below the deleted row 'old'.
  await KeyBoard.press('ArrowDown')
  await expect(cursor).toHaveCSS('top', '40px')

  await KeyBoard.press('ArrowDown')
  await expect(cursor).toHaveCSS('top', '60px')

  await KeyBoard.press('ArrowUp')
  await expect(cursor).toHaveCSS('top', '40px')

  await KeyBoard.press('ArrowUp')
  await expect(cursor).toHaveCSS('top', '0px')
}
