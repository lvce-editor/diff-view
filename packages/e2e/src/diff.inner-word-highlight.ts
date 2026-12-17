import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inner-word-highlight'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `const message = 'hello world'`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `const message = 'hello diffs'`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const beforeChangedTokens = Locator('.DiffEditorContentLeft .DiffToken--changed')
  const afterChangedTokens = Locator('.DiffEditorContentRight .DiffToken--changed')

  await expect(beforePane).toContainText(`const message = 'hello world'`)
  await expect(afterPane).toContainText(`const message = 'hello diffs'`)
  await expect(beforeChangedTokens).toHaveCount(1)
  await expect(afterChangedTokens).toHaveCount(1)
  const firstBeforeChangedToken = beforeChangedTokens.nth(0)
  await expect(firstBeforeChangedToken).toHaveText('world')
  const firstAfterChangedToken = afterChangedTokens.nth(0)
  await expect(firstAfterChangedToken).toHaveText('diffs')
}
