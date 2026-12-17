import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-replacement'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `abc`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `def`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // act
  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  // assert
  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(contentLeft).toHaveText('abc')
  await expect(contentRight).toHaveText('def')

  const leftRow = contentLeft.locator('.EditorRow').nth(0)
  const rightRow = contentRight.locator('.EditorRow').nth(0)
  await expect(leftRow).toHaveClass('Deletion')
  await expect(rightRow).toHaveClass('Insertion')
}
