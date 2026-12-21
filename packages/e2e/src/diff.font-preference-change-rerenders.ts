import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.font-preference-change-rerenders'

// Requires lvce-editor's renderer to forward preferences.changed to an open diff view (DiffView.handleSettingsChanged).
// Until that renderer change ships in the release used by this harness, the live update path cannot be observed end to end.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ndelta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  const firstRow = Locator('.DiffEditorRows .EditorRow').nth(0)
  await expect(firstRow).toHaveCSS('font-size', '12px')

  try {
    await Settings.update({ 'editor.fontSize': 18, 'editor.lineHeight': 30 })
    await expect(firstRow).toHaveCSS('font-size', '18px')
    await expect(firstRow).toHaveCSS('height', '30px')
  } finally {
    await Settings.update({ 'editor.fontSize': undefined, 'editor.lineHeight': undefined })
  }
}
