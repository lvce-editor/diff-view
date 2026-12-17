import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.invisible-bom'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const byteOrderMark = decodeURIComponent('%EF%BB%BF')
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `alpha`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `${byteOrderMark}alpha`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const changedTokens = Locator('.DiffToken--changed')

  await expect(beforePane).toContainText('alpha')
  await expect(afterPane).toContainText(`${byteOrderMark}alpha`)
  await expect(changedTokens).toHaveCount(2)
}
