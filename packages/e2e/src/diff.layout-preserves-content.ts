import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.layout-preserves-content'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `const value = cat`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `const value = cut`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setLayout', 'horizontal')

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')

  const expectedLocator0 = Locator('.DiffPrototypeLayout--horizontal')
  await expect(expectedLocator0).toBeVisible()
  await expect(beforePane).toContainText('const value = cat')
  await expect(afterPane).toContainText('const value = cut')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setLayout', 'vertical')

  const expectedLocator1 = Locator('.DiffPrototypeLayout--vertical')
  await expect(expectedLocator1).toBeVisible()
  await expect(beforePane).toContainText('const value = cat')
  await expect(afterPane).toContainText('const value = cut')
}
