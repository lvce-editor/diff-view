import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.command-palette-toggle-inline'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, QuickPick, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nbefore\nshared')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nafter\nshared')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

    const toggleInlineView = Locator('.QuickPickItem', { hasText: 'Compare: Toggle Inline View' })
    const inlineDiffEditor = Locator('.InlineDiffEditor')
    const leftPane = Locator('.DiffEditorContentLeft')
    const rightPane = Locator('.DiffEditorContentRight')
    await expect(rightPane).toBeVisible()

    // Side by side: the command palette lists the diff command and switches to the inline view.
    await QuickPick.open()
    await QuickPick.setValue('>Compare: Toggle Inline View')
    await expect(toggleInlineView).toBeVisible()
    await QuickPick.selectItem('Compare: Toggle Inline View')
    await expect(inlineDiffEditor).toBeVisible()
    await expect(inlineDiffEditor).toContainText('before')
    await expect(rightPane).toHaveCount(0)

    // Inline: the same command switches back to side by side.
    await QuickPick.open()
    await QuickPick.setValue('>Compare: Toggle Inline View')
    await expect(toggleInlineView).toBeVisible()
    await QuickPick.selectItem('Compare: Toggle Inline View')
    await expect(rightPane).toBeVisible()
    await expect(leftPane).toContainText('before')
    await expect(rightPane).toContainText('after')
    await expect(inlineDiffEditor).toHaveCount(0)
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
