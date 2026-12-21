import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-mode-toggle-empty-after-roundtrip'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'removed')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, '')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  // Toggling saves diffEditor.renderSideBySide; reset it because e2e tests reuse one page.
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')

    const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
    await expect(inlineRows).toContainText('removed')

    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.toggleDiffMode')
    const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
    await expect(leftRows).toHaveText('removed')
  } finally {
    await Settings.update({ 'diffEditor.renderSideBySide': undefined })
  }
}
