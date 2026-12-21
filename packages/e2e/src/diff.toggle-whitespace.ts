import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.toggle-whitespace'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.txt`,
    `same
before
shared`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.txt`,
    `same
after
shared`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const whitespaceToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorWhitespaceToggle')
  const activeWhitespaceToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorWhitespaceToggleActive')

  await expect(whitespaceToggle).toBeVisible()
  await expect(activeWhitespaceToggle).toHaveCount(0)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.toggleWhitespace')
  await expect(activeWhitespaceToggle).toHaveCount(1)
  await expect(whitespaceToggle).toHaveAttribute('aria-pressed', 'true')
}
