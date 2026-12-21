import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.accessible-viewer-escape-closes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\ndelta\ngamma')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const editorInput = Locator('.DiffEditorInput')
  const viewer = Locator('.DiffAccessibleViewer')
  const headerRow = Locator('.DiffAccessibleViewerHeaderRow')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')

  // side-by-side mode
  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('F7')
  await expect(viewer).toBeVisible()
  await expect(headerRow).toHaveText('1/1: @@ -1,3 +1,3 @@')
  await expect(headerRow).toBeFocused()

  await KeyBoard.press('Escape')
  await expect(viewer).toHaveCount(0)
  await expect(editorInput).toBeFocused()
  await expect(rightRows).toHaveText('alphadeltagamma')

  // inline mode
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')
  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('F7')
  await expect(viewer).toBeVisible()
  await expect(headerRow).toBeFocused()

  await KeyBoard.press('Escape')
  await expect(viewer).toHaveCount(0)
  await expect(inlineRows).toHaveText('alphabetadeltagamma')
  // Inline mode has no editor input to return focus to, but the diff keybindings keep working.
  await KeyBoard.press('F7')
  await expect(viewer).toBeVisible()
  await expect(headerRow).toBeFocused()
}
