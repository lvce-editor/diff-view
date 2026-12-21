import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.toolbar-toggle-whitespace-icon'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nvalue\nshared')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\n  value\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const whitespaceToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorWhitespaceToggle')
    const activeWhitespaceToggle = Locator('.EditorGroupHeader .DiffEditorWhitespaceToggleActive')
    const inlineDiffEditor = Locator('.InlineDiffEditor')
    await expect(whitespaceToggle).toHaveAttribute('title', 'Show whitespace')
    await expect(whitespaceToggle).toHaveAttribute('aria-label', 'Show whitespace')
    await expect(whitespaceToggle).toHaveAttribute('aria-pressed', 'false')
    await expect(activeWhitespaceToggle).toHaveCount(0)

    // eslint-disable-next-line e2e/no-direct-click -- clicking the editor title action is the behavior under test; no typed API clicks editor group header actions
    await whitespaceToggle.click()

    await expect(activeWhitespaceToggle).toHaveCount(1)
    await expect(whitespaceToggle).toHaveAttribute('aria-pressed', 'true')
    await expect(whitespaceToggle).toHaveAttribute('title', 'Hide whitespace')

    // The toggle state follows the diff view in inline mode too.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')
    await expect(inlineDiffEditor).toBeVisible()
    await expect(whitespaceToggle).toHaveAttribute('aria-pressed', 'true')

    // eslint-disable-next-line e2e/no-direct-click -- clicking the editor title action is the behavior under test; no typed API clicks editor group header actions
    await whitespaceToggle.click()

    await expect(activeWhitespaceToggle).toHaveCount(0)
    await expect(whitespaceToggle).toHaveAttribute('aria-pressed', 'false')
    await expect(whitespaceToggle).toHaveAttribute('title', 'Show whitespace')
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
