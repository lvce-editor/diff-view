import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-ctrl-f-does-not-edit-file'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'gamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await Command.execute('DiffView.handleClickRightSide')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const searchInput = Locator('.DiffSearchInput')

  await KeyBoard.press('Control+f')
  await expect(searchInput).toBeFocused()
  await searchInput.type('weight')

  await expect(searchInput).toHaveValue('weight')
  await expect(rightRows).toHaveText('gamma')
}
