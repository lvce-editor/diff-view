import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.setting-render-side-by-side-false'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared\nold line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared\nnew line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const horizontalEditor = Locator('.DiffEditorHorizontal')
  const contentRightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const inlineDiffEditor = Locator('.InlineDiffEditor')
  const inlineDiffEditorRows = Locator('.InlineDiffEditor .DiffEditorRows')
  const modeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorModeToggle')

  await Settings.update({ 'diffEditor.renderSideBySide': false })
  try {
    // The default 1280 px viewport is wide enough for side by side, but the setting opens the diff inline.
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
    await expect(inlineDiffEditor).toBeVisible()
    await expect(inlineDiffEditorRows).toContainText('old line')
    await expect(inlineDiffEditorRows).toContainText('new line')
    await expect(horizontalEditor).toHaveCount(0)
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Side by side diff')

    // The toggle still switches this diff to side by side.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')
    await expect(horizontalEditor).toBeVisible()
    await expect(contentRightRows).toContainText('new line')
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Inline diff')
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
