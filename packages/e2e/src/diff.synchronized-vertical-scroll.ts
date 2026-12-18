import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.synchronized-vertical-scroll'

const getContent = (): string => {
  return Array.from({ length: 80 }, (_, index) => `line ${index + 1}`).join('\n')
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const content = getContent()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, content)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, content)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(leftRows).toContainText('line 1')
  // Scroll only the right pane; the left pane must follow to the same row.
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(rightRows).toContainText('line 80')
  await expect(leftRows).toContainText('line 80')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, -9999)
  await expect(leftRows).toContainText('line 1')
  await expect(rightRows).toContainText('line 1')
}
