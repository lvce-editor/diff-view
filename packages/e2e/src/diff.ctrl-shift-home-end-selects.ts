import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.ctrl-shift-home-end-selects'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const editorInput = Locator('.DiffEditorInput')
  const selections = Locator('.DiffEditorContentRight .DiffEditorSelection')
  await expect(rightRows).toHaveText('alphabetagamma')

  await Command.execute('DiffView.handleClickRightSide')
  // After "be" on the second line.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 2, 1)
  await expect(editorInput).toBeFocused()

  await KeyBoard.press('Control+Shift+End')
  // The rest of "beta" with its line break, and "gamma".
  await expect(selections).toHaveCount(2)

  await KeyBoard.press('Control+Shift+Home')
  // The anchor stays after "be": "alpha" with its line break, and "be".
  await expect(selections).toHaveCount(2)

  // Typing replaces the selected text.
  await editorInput.type('X')
  await expect(rightRows).toHaveText('Xtagamma')
  await expect(selections).toHaveCount(0)
}
