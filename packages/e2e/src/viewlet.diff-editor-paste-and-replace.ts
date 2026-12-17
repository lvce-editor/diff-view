import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-paste-and-replace'
// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'one\ntwo\nthree')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'one\ntwo\nthree')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const input = Locator('.DiffEditorInput')

  await expect(input).toHaveCount(1)
  // simulate paste replacing 'two' with '2'
  // set input to full content with replacement
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleInput', 'one\n2\nthree')

  await expect(afterRows).toHaveText('one\n2\nthree')
}
