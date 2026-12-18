import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-wraps-around'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha one\nshared\nalpha two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta one\nshared\nalpha three')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+f')
  const searchInput = Locator('.DiffSearchInput')
  await expect(searchInput).toBeFocused()
  await searchInput.type('alpha')

  const matchCount = Locator('.DiffSearchMatchCount')
  await expect(matchCount).toHaveText('1 of 3')

  await KeyBoard.press('Shift+Enter')
  await expect(matchCount).toHaveText('3 of 3')

  await KeyBoard.press('Enter')
  await expect(matchCount).toHaveText('1 of 3')
}
