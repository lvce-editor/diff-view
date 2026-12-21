import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-mode'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `same
before
shared`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `same
after
shared`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const diffEditorHorizontal = Locator('.DiffEditorHorizontal')
  const contentLeftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const modeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorModeToggle')

  await expect(diffEditorHorizontal).toBeVisible()
  await expect(contentLeftRows).toContainText('before')
  await expect(contentRightRows).toContainText('after')
  await expect(modeToggle).toHaveAttribute('title', 'Switch to Inline diff')
}
