import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.invisible-soft-hyphen'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const softHyphen = decodeURIComponent('%C2%AD')
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `cooperate`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `co${softHyphen}operate`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  // const changedTokens = Locator('.DiffToken--changed')

  await expect(beforePane).toContainText('cooperate')
  await expect(afterPane).toContainText(`co${softHyphen}operate`)
  // await expect(changedTokens).toHaveCount(2)
}
