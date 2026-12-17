import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.word-wrap-side-by-side'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const longLine = 'side by side word wrap content '.repeat(40)

  await FileSystem.writeFile(`${tmpDir}/before.txt`, '')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, longLine)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setWordWrap', true)

  const insertedRow = Locator('.DiffEditorContentRight .EditorRow.Insertion')

  await expect(insertedRow).toBeVisible()
  await expect(insertedRow).toHaveText(longLine)
}
