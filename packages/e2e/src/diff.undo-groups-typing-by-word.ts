import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.undo-groups-typing-by-word'

// Like VS Code, consecutive typing is undone a word at a time: one Ctrl+Z removes ` 42`, not just `2`.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'first line\nlast line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'first line\n\nlast line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 1)
  for (const char of 'export const added = 42') {
    await Command.execute('DiffView.handleBeforeInput', 'insertText', char)
  }

  const input = Locator('.DiffEditorInput')
  const typedRow = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow').nth(1)
  await expect(typedRow).toHaveText('export const added = 42')
  await expect(input).toBeFocused()

  await KeyBoard.press('Control+z')
  await expect(typedRow).toHaveText('export const added =')

  await KeyBoard.press('Control+z')
  await expect(typedRow).toHaveText('export const added')

  await KeyBoard.press('Control+Shift+z')
  await expect(typedRow).toHaveText('export const added =')
}
