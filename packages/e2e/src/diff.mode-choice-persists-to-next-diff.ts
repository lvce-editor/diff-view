import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.mode-choice-persists-to-next-diff'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/first-before.txt`, 'shared\nfirst old')
  await FileSystem.writeFile(`${tmpDir}/first-after.txt`, 'shared\nfirst new')
  await FileSystem.writeFile(`${tmpDir}/second-before.txt`, 'shared\nsecond old')
  await FileSystem.writeFile(`${tmpDir}/second-after.txt`, 'shared\nsecond new')
  await FileSystem.writeFile(`${tmpDir}/third-before.txt`, 'shared\nthird old')
  await FileSystem.writeFile(`${tmpDir}/third-after.txt`, 'shared\nthird new')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const horizontalEditor = Locator('.DiffEditorHorizontal')
  const contentRightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const inlineDiffEditor = Locator('.InlineDiffEditor')
  const inlineDiffEditorRows = Locator('.InlineDiffEditor .DiffEditorRows')
  const modeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorModeToggle')

  try {
    await DiffView.open(`${tmpDir}/first-before.txt`, `${tmpDir}/first-after.txt`)
    await expect(horizontalEditor).toBeVisible()
    await expect(contentRightRows).toContainText('first new')

    // An explicit toggle to inline is remembered for the next diff.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')
    await expect(inlineDiffEditor).toBeVisible()

    await DiffView.open(`${tmpDir}/second-before.txt`, `${tmpDir}/second-after.txt`)
    await expect(inlineDiffEditorRows).toContainText('second new')
    await expect(horizontalEditor).toHaveCount(0)
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Side by side diff')

    // Toggling back to side by side is remembered as well.
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')
    await expect(horizontalEditor).toBeVisible()

    await DiffView.open(`${tmpDir}/third-before.txt`, `${tmpDir}/third-after.txt`)
    await expect(contentRightRows).toContainText('third new')
    await expect(inlineDiffEditor).toHaveCount(0)
    await expect(modeToggle).toHaveAttribute('title', 'Switch to Inline diff')
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
