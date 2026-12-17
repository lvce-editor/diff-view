import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.multi-hunk-line-numbers'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `line 1
before top
line 3
line 4
before middle
line 6
line 7
before bottom`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `line 1
after top
line 3
line 4
after middle
line 6
line 7
after bottom`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftLineNumbers = Locator('.DiffEditorContentLeft .DiffEditorLineNumber')
  const rightLineNumbers = Locator('.DiffEditorContentRight .DiffEditorLineNumber')
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const firstLeftLineNumber = leftLineNumbers.nth(0)
  await expect(firstLeftLineNumber).toHaveText('1')
  const firstRightLineNumber = rightLineNumbers.nth(0)
  await expect(firstRightLineNumber).toHaveText('1')
  await expect(leftRows).toContainText('before top')
  await expect(rightRows).toContainText('after top')
  await expect(leftRows).toContainText('before middle')
  await expect(rightRows).toContainText('after middle')
  await expect(leftRows).toContainText('before bottom')
  await expect(rightRows).toContainText('after bottom')
}
