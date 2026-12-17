import type { Test } from '@lvce-editor/test-with-playwright'

const getDeletedContent = (): string => {
  const lines: string[] = []

  for (let lineNumber = 1; lineNumber <= 250_000; lineNumber++) {
    lines.push(`deleted line ${lineNumber}`)
  }

  return lines.join('\n')
}

export const name = 'diff.two-hundred-fifty-thousand-lines-deleted'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()

  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, getDeletedContent())
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, ``)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforeRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(beforeRows).toBeVisible()
  await expect(beforeRows).toContainText('deleted line 1')
  await expect(afterRows).toHaveText('')
  const expectedLocator0 = Locator('.DiffScrollBar')
  await expect(expectedLocator0).toHaveCount(1)
}
