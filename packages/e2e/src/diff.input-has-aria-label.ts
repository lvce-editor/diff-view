import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.input-has-aria-label'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nold value\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew value\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The textarea is the only focusable element of the text area, so screen readers announce its label.
  const input = Locator('.DiffEditorContentRight .DiffEditorInput')
  await expect(input).toHaveCount(1)
  await expect(input).toHaveAttribute('aria-label', 'Diff editor, modified side')

  const toolbar = Locator('.EditorGroupHeader .DiffEditorActions')
  await expect(toolbar).toHaveAttribute('role', 'toolbar')
  await expect(toolbar).toHaveAttribute('aria-label', 'Diff editor actions')
}
