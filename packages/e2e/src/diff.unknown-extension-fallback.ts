import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.unknown-extension-fallback'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.customext`,
    `plain before
shared`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.customext`,
    `plain after
shared`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.customext`, `${tmpDir}/after.customext`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const modeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorModeToggle')
  await expect(leftRows).toContainText('plain before')
  await expect(rightRows).toContainText('plain after')
  await expect(modeToggle).toHaveAttribute('title', 'Switch to Inline diff')
}
