import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.uses-editor-font-size'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha\nbeta\ngamma')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'alpha\nbeta\ndelta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await Settings.update({ 'editor.fontSize': 18 })
  try {
    await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
    const row1 = Locator('.DiffEditorRows .EditorRow').nth(0)
    await expect(row1).toHaveCSS('font-size', '18px')

    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('DiffView.setDiffMode', 'inline')
    const row2 = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow').nth(0)
    await expect(row2).toHaveCSS('font-size', '18px')
  } finally {
    await Settings.update({ 'editor.fontSize': undefined })
  }
}
