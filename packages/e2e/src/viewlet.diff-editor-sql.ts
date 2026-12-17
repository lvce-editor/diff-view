import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-sql'

// Requires the integrated diff view and the editor workers that render its two sides.
export const skip = 1

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/query-before.sql`,
    `SELECT id, name
FROM users
WHERE id = 1;
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/query-after.sql`,
    `SELECT id, name
FROM users
WHERE id = 2;
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/query-before.sql`, `${tmpDir}/query-after.sql`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')
  const keywordTokensLeft = Locator('.DiffEditorContentLeft .Token.Keyword')
  const keywordTokensRight = Locator('.DiffEditorContentRight .Token.Keyword')
  const numericTokensLeft = Locator('.DiffEditorContentLeft .Token.Numeric')
  const numericTokensRight = Locator('.DiffEditorContentRight .Token.Numeric')

  await expect(contentLeft).toContainText('WHERE id = 1;')
  await expect(contentRight).toContainText('WHERE id = 2;')
  await expect(keywordTokensLeft).toHaveCount(3)
  await expect(keywordTokensRight).toHaveCount(3)
  await expect(numericTokensLeft).toHaveCount(1)
  await expect(numericTokensRight).toHaveCount(1)
}
