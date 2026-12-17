import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-multiline-edit'
// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'line1\nline2\nline3')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'line1\nline2\nline3')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const input = Locator('.DiffEditorInput')

  await expect(input).toHaveCount(1)
  // insert text in the middle line
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleInput', 'line1\nmid-line\nline3')

  await expect(afterRows).toHaveText('line1\nmid-line\nline3')
}
