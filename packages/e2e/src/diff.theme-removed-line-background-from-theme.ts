import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.theme-removed-line-background-from-theme'

export const test: Test = async ({ Command, DiffView, expect, Extension, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same\nremoved')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // The fixture theme sets DiffEditorRemovedLineBackground to rgb(140, 20, 30).
  await Extension.addWebExtension(import.meta.resolve('../fixtures/diff-color-theme'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('ColorTheme.setColorTheme', 'test-diff-color-theme')

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const removedRow = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  await expect(removedRow).toHaveText('removed')
  await expect(removedRow).toHaveCSS('background-color', 'rgb(140, 20, 30)')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineRemovedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Deletion')
  await expect(inlineRemovedRow).toHaveText('removed')
  await expect(inlineRemovedRow).toHaveCSS('background-color', 'rgb(140, 20, 30)')
}
