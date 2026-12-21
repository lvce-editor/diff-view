import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.theme-diagonal-fill-from-theme'

export const test: Test = async ({ Command, DiffView, expect, Extension, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'same')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'same\nadded')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  // The fixture theme sets DiffEditorDiagonalFill to rgb(200, 100, 0).
  await Extension.addWebExtension(import.meta.resolve('../fixtures/diff-color-theme'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('ColorTheme.setColorTheme', 'test-diff-color-theme')

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const fillerRow = Locator('.DiffEditorContentLeft .EditorRow.DiffEditorLineMissing')
  await expect(fillerRow).toHaveCount(1)
  await expect(fillerRow).toHaveCSS(
    'background-image',
    'repeating-linear-gradient(135deg, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 5px, rgb(200, 100, 0) 5px, rgb(200, 100, 0) 6px)',
  )
}
