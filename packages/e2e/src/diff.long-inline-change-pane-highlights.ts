import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.long-inline-change-pane-highlights'

// export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `function loadUserProfileSummary() {}`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `function loadUserProfileCard() {}`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')

  const expectedLocator0 = Locator('.DiffEditorContentLeft .DiffToken--changed')
  await expect(expectedLocator0).toHaveCount(2)
  const expectedLocator1 = Locator('.DiffEditorContentRight .DiffToken--changed')
  await expect(expectedLocator1).toHaveCount(2)
  await expect(beforePane).toHaveText('function loadUserProfileSummary() {}')
  await expect(afterPane).toHaveText('function loadUserProfileCard() {}')
}
