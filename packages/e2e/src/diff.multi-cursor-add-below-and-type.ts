import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.multi-cursor-add-below-and-type'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma\ndelta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ngamma\ndelta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const firstRow = rightRows.nth(0)
  const secondRow = rightRows.nth(1)
  const thirdRow = rightRows.nth(2)
  const fourthRow = rightRows.nth(3)
  const cursors = Locator('.DiffEditorContentRight .EditorCursorRight')
  const editorInput = Locator('.DiffEditorInput')
  await expect(rightRows).toHaveCount(4)

  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 0)
  await expect(editorInput).toBeFocused()
  await expect(cursors).toHaveCount(1)

  await KeyBoard.press('Shift+Alt+ArrowDown')
  await expect(cursors).toHaveCount(2)
  await KeyBoard.press('Shift+Alt+ArrowDown')
  await expect(cursors).toHaveCount(3)

  await editorInput.type('// ')

  await expect(firstRow).toHaveText('// alpha')
  await expect(secondRow).toHaveText('// beta')
  await expect(thirdRow).toHaveText('// gamma')
  await expect(fourthRow).toHaveText('delta')
}
