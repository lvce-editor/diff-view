import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.theme-inserted-line-background-from-theme'

export const test: Test = async ({ Command, DiffView, expect, Extension, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nadded')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // The fixture theme sets DiffEditorInsertedLineBackground to rgb(10, 120, 30).
  await Extension.addWebExtension(import.meta.resolve('../fixtures/diff-color-theme'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('ColorTheme.setColorTheme', 'test-diff-color-theme')

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const insertedRow = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  await expect(insertedRow).toHaveText('added')
  await expect(insertedRow).toHaveCSS('background-color', 'rgb(10, 120, 30)')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineInsertedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Insertion')
  await expect(inlineInsertedRow).toHaveText('added')
  await expect(inlineInsertedRow).toHaveCSS('background-color', 'rgb(10, 120, 30)')
}
