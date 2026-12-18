import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inner-highlight-colors-differ'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `const value = cat`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `const value = cut`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  // The removed (red) and inserted (green) inner highlights use different computed background colors.
  const removedToken = Locator('.DiffEditorContentLeft .DiffToken--removed')
  await expect(removedToken).toHaveCSS('background-color', 'rgba(248, 81, 73, 0.4)')
  const insertedToken = Locator('.DiffEditorContentRight .DiffToken--inserted')
  await expect(insertedToken).toHaveCSS('background-color', 'rgba(46, 160, 67, 0.45)')
}
