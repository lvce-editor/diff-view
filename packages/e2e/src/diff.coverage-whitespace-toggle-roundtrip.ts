import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-whitespace-toggle-roundtrip'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'before value')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'after value')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const activeToggle = Locator('.EditorGroupHeader .DiffEditorActions .DiffEditorWhitespaceToggleActive')
  await expect(activeToggle).toHaveCount(0)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.toggleWhitespace')
  await expect(activeToggle).toHaveCount(1)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.toggleWhitespace')
  await expect(activeToggle).toHaveCount(0)
}
