import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-right-side'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  const afterRow = afterRows.locator('.EditorRow').nth(0)
  const input = Locator('.DiffEditorInput')

  await expect(input).toHaveCount(1)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleInput', 'gamma ')

  await expect(input).toHaveValue('gamma ')
  await expect(afterRows).toHaveText('gamma beta')
  await expect(afterRow).toHaveClass('EditorRow Insertion')
}
