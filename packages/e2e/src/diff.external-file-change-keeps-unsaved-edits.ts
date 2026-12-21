import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.external-file-change-keeps-unsaved-edits'

// The modified side has unsaved edits when its file changes outside the diff view.
// The edits stay and the tab stays dirty; the original side still reloads.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 4, 0)
  await Command.execute('DiffView.handleBeforeInput', 'insertText', 'x')

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const dirtyTab = Locator('.MainTabSelected.MainTabModified')
  await expect(rightRows).toHaveText('betax')
  await expect(dirtyTab).toHaveCount(1)

  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'changed on disk')
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha changed')

  await expect(leftRows).toHaveText('alpha changed')
  await expect(rightRows).toHaveText('betax')
  await expect(dirtyTab).toHaveCount(1)
}
