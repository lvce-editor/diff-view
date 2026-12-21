import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.long-line-added'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLine = 'very long added line '.repeat(80)

  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, ``)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, longLine)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const insertedRow = Locator('.DiffEditorContentRight .DiffEditorRows')
  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(insertedRow).toBeVisible()
  await expect(insertedRow).toHaveText(longLine)
  await expect(afterRows).toHaveText(longLine)
}
