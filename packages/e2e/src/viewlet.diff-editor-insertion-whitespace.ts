import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-insertion-whitespace'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `abc`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `abc `)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')
  const rowLeft = contentLeft.locator('.EditorRow').nth(0)
  const rowRight = contentRight.locator('.EditorRow').nth(1) // TODO

  await expect(contentLeft).toHaveText('abc')
  await expect(contentRight).toHaveText('abc ')
  await expect(rowLeft).toHaveClass('Deletion')
  await expect(rowRight).toHaveClass('Insertion')
}
