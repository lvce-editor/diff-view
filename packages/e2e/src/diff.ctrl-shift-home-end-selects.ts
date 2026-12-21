import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.ctrl-shift-home-end-selects'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // Own file names, because a diff with the same files and content that an earlier test scrolled reopens at that position.
  await FileSystem.writeFile(`${tmpDir}/before-ctrl-shift-home-end-selects.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after-ctrl-shift-home-end-selects.txt`, 'alpha\nbeta\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-ctrl-shift-home-end-selects.txt`, `${tmpDir}/after-ctrl-shift-home-end-selects.txt`)

  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const editorInput = Locator('.DiffEditorInput')
  const selections = Locator('.DiffEditorContentRight .DiffEditorSelection')
  const firstSelection = Locator('.DiffEditorContentRight .DiffEditorSelection-0')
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
  // The anchor stays after "be": "alpha" with its line break, and "be". The first highlight moves to the first row.
  await expect(firstSelection).toHaveCSS('top', '0px')
  await expect(selections).toHaveCount(2)

  // Typing replaces the selected text.
  await editorInput.type('X')
  await expect(rightRows).toHaveText('Xtagamma')
  await expect(selections).toHaveCount(0)
}
