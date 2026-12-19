import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-mode'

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
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineDiffEditor = Locator('.InlineDiffEditor')
  const inlineDiffEditorRows = Locator('.InlineDiffEditor .DiffEditorRows')
  const modeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorModeToggle')

  await expect(inlineDiffEditor).toBeVisible()
  await expect(inlineDiffEditorRows).toContainText('before')
  await expect(inlineDiffEditorRows).toContainText('after')
  await expect(modeToggle).toHaveAttribute('title', 'Switch to Side by side diff')
}
