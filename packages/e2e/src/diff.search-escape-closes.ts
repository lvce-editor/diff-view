import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-escape-closes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await Command.execute('DiffView.handleClickRightSide')
  const input = Locator('.DiffEditorInput')
  const searchHeader = Locator('.DiffSearchHeader')

  await KeyBoard.press('Control+f')
  await expect(searchHeader).toBeVisible()

  await KeyBoard.press('Escape')
  await expect(searchHeader).toHaveCount(0)
  await expect(input).toBeFocused()
}
