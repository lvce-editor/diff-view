import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.switch-mode-button'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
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

  // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const diffEditorHorizontal = Locator('.DiffEditorHorizontal')
    const inlineDiffEditor = Locator('.InlineDiffEditor')
    const inlineDiffEditorRows = Locator('.InlineDiffEditor .DiffEditorRows')
    const contentLeftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
    const contentRightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
    const modeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorModeToggle')

    await expect(diffEditorHorizontal).toBeVisible()
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Inline diff')
    await expect(modeToggle).toHaveAttribute('aria-label', 'Switch to Inline diff')

    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')

    await expect(inlineDiffEditor).toBeVisible()
    await expect(inlineDiffEditorRows).toContainText('before')
    await expect(inlineDiffEditorRows).toContainText('after')
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Side by side diff')

    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')

    await expect(diffEditorHorizontal).toBeVisible()
    await expect(contentLeftRows).toContainText('before')
    await expect(contentRightRows).toContainText('after')
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Inline diff')
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
