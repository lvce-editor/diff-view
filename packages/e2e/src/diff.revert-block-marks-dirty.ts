import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.revert-block-marks-dirty'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const revertButtons = Locator('.DiffEditorContentRight .DiffEditorRevertBlock')
  await expect(revertButtons).toHaveCount(1)
  await Command.execute('DiffView.handleClickAction', 'revertBlock:0')

  const rows = Locator('.DiffEditorContentRight .EditorRow')
  await expect(rows).toHaveCount(1)
  const row0 = rows.nth(0)
  await expect(row0).toHaveText('alpha')
  // The reverted text is not saved yet, so the tab shows unsaved changes.
  const dirtyTab = Locator('.MainTabSelected.MainTabModified')
  await expect(dirtyTab).toHaveCount(1)
}
