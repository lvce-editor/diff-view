import type { Test } from '@lvce-editor/test-with-playwright'

const wordJoiner = '\u{2060}'

export const name = 'diff.invisible-word-joiner'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, `resume`)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `re${wordJoiner}sume`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  // const changedTokens = Locator('.DiffToken--changed')

  await expect(beforePane).toHaveText('resume')
  await expect(afterPane).toHaveText(`re${wordJoiner}sume`)
  // await expect(changedTokens).toHaveCount(2)
}
