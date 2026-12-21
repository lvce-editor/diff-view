import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.undo-groups-typing-by-word-inline-mode'

// Like VS Code, consecutive typing is undone a word at a time: one Ctrl+Z removes ` 42`, not just `2`.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'first line\nlast line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'first line\n\nlast line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 1)
  for (const char of 'export const added = 42') {
    await Command.execute('DiffView.handleBeforeInput', 'insertText', char)
  }

  const typedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow').nth(1)
  await expect(typedRow).toHaveText('export const added = 42')

  await KeyBoard.press('Control+z')
  await expect(typedRow).toHaveText('export const added =')

  await KeyBoard.press('Control+z')
  await expect(typedRow).toHaveText('export const added')

  await KeyBoard.press('Control+y')
  await expect(typedRow).toHaveText('export const added =')
}
