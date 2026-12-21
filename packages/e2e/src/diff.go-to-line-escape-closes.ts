import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.go-to-line-escape-closes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  await Command.execute('DiffView.handleClickRightSide')
  const editorInput = Locator('.DiffEditorInput')
  const goToLineWidget = Locator('.DiffGoToLineWidget')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')

  await KeyBoard.press('Control+g')
  await expect(goToLineWidget).toBeVisible()

  await KeyBoard.press('Escape')
  await expect(goToLineWidget).toHaveCount(0)
  await expect(editorInput).toBeFocused()
  await expect(rightRows).toHaveText('alphagamma')
}
