import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-marks-tab-dirty-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const dirtyTab = Locator('.MainTabSelected.MainTabModified')
  await expect(dirtyTab).toHaveCount(0)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 4, 0)

  await Command.execute('DiffView.handleBeforeInput', 'insertText', 'x')

  const insertedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow').nth(1)
  await expect(insertedRow).toHaveText('betax')
  await expect(dirtyTab).toHaveCount(1)
}
