import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-fast-backspace'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'abcdefghijklmnopqrst')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const input = Locator('.DiffEditorInput')
  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 15, 0)

  // KeyBoard.press only dispatches the key events, so all ten deletions are in flight at the same time.
  for (let i = 0; i < 10; i++) {
    await KeyBoard.press('Backspace')
  }

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const firstRow = afterRows.nth(0)
  await expect(firstRow).toHaveText('abcdepqrst')
}
