import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-save-writes-file-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  await Command.execute('DiffView.handleClickRightSide')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 4, 0)

  await Command.execute('DiffView.handleBeforeInput', 'insertText', 'x')

  const insertedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow').nth(1)
  const dirtyTab = Locator('.MainTabSelected.MainTabModified')
  await expect(insertedRow).toHaveText('betax')
  await expect(dirtyTab).toHaveCount(1)

  await KeyBoard.press('Control+s')

  await expect(dirtyTab).toHaveCount(0)
  await FileSystem.shouldHaveFile(`${tmpDir}/after.txt`, 'betax')
}
