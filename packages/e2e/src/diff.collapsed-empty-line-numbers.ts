import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.collapsed-empty-line-numbers'

const getDeletedContent = (): string => {
  const lines: string[] = []

  for (let lineNumber = 1; lineNumber <= 12; lineNumber++) {
    lines.push(`deleted line ${lineNumber}`)
  }

  return lines.join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()

  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, getDeletedContent())
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, `deleted line 1`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const rightLineNumbers = Locator('.DiffEditorContentRight .DiffEditorLineNumber')
  const rightEmptyLineNumbers = Locator('.DiffEditorContentRight .DiffEditorLineNumberEmpty')

  await expect(rightLineNumbers).toHaveCount(1)
  const expectedLocator0 = rightLineNumbers.nth(0)
  await expect(expectedLocator0).toHaveText('1')
  await expect(rightEmptyLineNumbers).toHaveCount(1)
  const expectedLocator1 = rightEmptyLineNumbers.nth(0)
  await expect(expectedLocator1).toHaveClass('Height-220')
}
