import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.multi-cursor-ctrl-alt-down-escape'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\ntwo\nthree')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const firstRow = rightRows.nth(0)
  const secondRow = rightRows.nth(1)
  const thirdRow = rightRows.nth(2)
  const cursors = Locator('.DiffEditorContentRight .EditorCursorRight')
  const editorInput = Locator('.DiffEditorInput')
  await expect(rightRows).toHaveCount(3)

  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 3, 2)
  await expect(editorInput).toBeFocused()

  // Ctrl+Alt+Up adds cursors above, Ctrl+Alt+Down below; the cursor already on the last line has none below it.
  await KeyBoard.press('Control+Alt+ArrowUp')
  await expect(cursors).toHaveCount(2)
  await KeyBoard.press('Control+Alt+ArrowUp')
  await expect(cursors).toHaveCount(3)
  await editorInput.type('!')
  await expect(firstRow).toHaveText('one!')
  await expect(secondRow).toHaveText('two!')
  await expect(thirdRow).toHaveText('thr!ee')

  // Escape keeps only the primary cursor, so the next character is typed once.
  await KeyBoard.press('Escape')
  await expect(cursors).toHaveCount(1)
  await editorInput.type('?')
  await expect(thirdRow).toHaveText('thr!?ee')
  await expect(firstRow).toHaveText('one!')
  await expect(secondRow).toHaveText('two!')
}
