import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-undo-redo'
// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'start')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'start')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const input = Locator('.DiffEditorInput')

  await expect(input).toHaveCount(1)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleInput', 'A')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleInput', 'B')

  await expect(afterRows).toHaveText('startAB')

  // Undo (Ctrl+z)
  await KeyBoard.press('Control+z')
  await expect(afterRows).toHaveText('startA')

  // Redo (Ctrl+y)
  await KeyBoard.press('Control+y')
  await expect(afterRows).toHaveText('startAB')
}
