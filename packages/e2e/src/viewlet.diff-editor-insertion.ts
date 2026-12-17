import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-insertion'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, ``)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `def`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // act
  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  // assert
  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(contentLeft).toHaveText('')
  await expect(contentRight).toHaveText('def')
  const rowLeft = contentLeft.locator('.EditorRow').nth(0)
  await expect(rowLeft).toHaveClass('Deletion')
  const rowRight = contentRight.locator('.EditorRow').nth(1) // TODO
  await expect(rowRight).toHaveClass('Insertion')
}
