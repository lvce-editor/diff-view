import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-ctrl-f-inline-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  await Command.execute('DiffView.handleClickRightSide')

  await KeyBoard.press('Control+f')

  const inlineEditor = Locator('.InlineDiffEditor')
  const searchInput = Locator('.DiffSearchInput')

  await expect(inlineEditor).toBeVisible()
  await expect(searchInput).toBeFocused()

  await searchInput.type('weight')

  await expect(searchInput).toHaveValue('weight')
  await expect(inlineEditor).toContainText('gamma')
}
