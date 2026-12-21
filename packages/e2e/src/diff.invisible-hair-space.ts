import type { Test } from '@lvce-editor/test-with-playwright'

const hairSpace = '\u{200A}'

export const name = 'diff.invisible-hair-space'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `alpha beta`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `alpha${hairSpace}beta`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  // const changedTokens = Locator('.DiffToken--changed')

  await expect(beforePane).toHaveText('alpha beta')
  await expect(afterPane).toHaveText(`alpha${hairSpace}beta`)
  // await expect(changedTokens).toHaveCount(2)
}
