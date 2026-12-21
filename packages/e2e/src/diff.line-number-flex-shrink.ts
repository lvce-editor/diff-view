import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.line-number-flex-shrink'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const lineNumber = Locator('.DiffEditorContentLeft .DiffEditorLineNumber').nth(0)
  await expect(lineNumber).toHaveCount(1)
  await expect(lineNumber).toHaveCSS('flex-shrink', '0')
}
