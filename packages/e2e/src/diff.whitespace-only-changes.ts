import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.whitespace-only-changes'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `function main() {
  const value = 1

  return value
}`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `function main() {
\tconst value = 1
    
    return value
}`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const beforeRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(beforeRows).toContainText('const value = 1')
  await expect(afterRows).toContainText('const value = 1')
  await expect(beforeRows).toContainText('return value')
  await expect(afterRows).toContainText('return value')
  const changedToken = Locator('.DiffToken--changed').nth(0)
  await expect(changedToken).toBeVisible()
}
