import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.toolbar-not-overlapping-content'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLine = 'x'.repeat(400)
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `${longLine}\nbefore\nshared`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `${longLine}\nafter\nshared`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const toolbar = Locator('.EditorGroupHeader .DiffEditorActions')
    const overlay = Locator('.DiffEditorButtons')
    const diffEditorHorizontal = Locator('.DiffEditorHorizontal')
    const actionsInSideBySideContent = Locator('.DiffEditor .DiffEditorActions')
    const modeToggleInSideBySideContent = Locator('.DiffEditor .DiffEditorModeToggle')
    const inlineDiffEditor = Locator('.InlineDiffEditor')
    const actionsInInlineContent = Locator('.InlineDiffEditor .DiffEditorActions')
    const modeToggleInInlineContent = Locator('.InlineDiffEditor .DiffEditorModeToggle')

    await expect(diffEditorHorizontal).toBeVisible()
    await expect(toolbar).toBeVisible()
    await expect(toolbar).toHaveAttribute('role', 'toolbar')
    await expect(overlay).toHaveCount(0)
    await expect(actionsInSideBySideContent).toHaveCount(0)
    await expect(modeToggleInSideBySideContent).toHaveCount(0)

    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')

    await expect(inlineDiffEditor).toBeVisible()
    await expect(toolbar).toBeVisible()
    await expect(overlay).toHaveCount(0)
    await expect(actionsInInlineContent).toHaveCount(0)
    await expect(modeToggleInInlineContent).toHaveCount(0)
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
