import type { Test } from '@lvce-editor/test-with-playwright'

const narrowNoBreakSpace = '\u{202F}'

export const name = 'diff.invisible-narrow-no-break-space'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `hello world`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `hello${narrowNoBreakSpace}world`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  // const changedTokens = Locator('.DiffToken--changed')

  await expect(beforePane).toHaveText('hello world')
  await expect(afterPane).toHaveText(`hello${narrowNoBreakSpace}world`)
  // await expect(changedTokens).toHaveCount(2)
}
