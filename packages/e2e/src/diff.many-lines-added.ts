import type { Test } from '@lvce-editor/test-with-playwright'

const getAddedContent = (): string => {
  let content = ''
  for (let lineNumber = 1; lineNumber <= 63; lineNumber++) {
    content += `added line ${lineNumber}\n`
  }
  return content
}

export const name = 'diff.many-lines-added'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const addedContent = getAddedContent()

  await FileSystem.writeFile(`${tmpDir}/file-1.txt`, ``)
  await FileSystem.writeFile(`${tmpDir}/file-2.txt`, addedContent)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.txt`, `${tmpDir}/file-2.txt`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(beforePane).toHaveText('')
  const expectedLocator0 = Locator('.DiffScrollBar')
  await expect(expectedLocator0).toHaveCount(1)
  await expect(afterPane).toContainText('added line 1')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)

  await expect(afterPane).toContainText('added line 63')
}
