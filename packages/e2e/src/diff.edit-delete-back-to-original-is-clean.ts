import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-delete-back-to-original-is-clean'

// The diff view has no undo yet (see viewlet.diff-editor-undo-redo), so the edit is taken back with Backspace.
// The tab is dirty only while the modified side differs from the file on disk.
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

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const dirtyTab = Locator('.MainTabSelected.MainTabModified')
  await expect(afterRows).toHaveText('betax')
  await expect(dirtyTab).toHaveCount(1)

  await Command.execute('DiffView.deleteLeft')

  await expect(afterRows).toHaveText('beta')
  await expect(dirtyTab).toHaveCount(0)
}
