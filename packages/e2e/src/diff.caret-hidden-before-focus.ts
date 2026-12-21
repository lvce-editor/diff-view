import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.caret-hidden-before-focus'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'alpha')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'beta')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const cursor = Locator('.EditorCursorRight')
  const input = Locator('.DiffEditorInput')

  await expect(input).toHaveCount(1)
  await expect(cursor).toHaveCSS('visibility', 'hidden')

  // Inline mode has a caret too; switching to it must not reveal the caret before the text input is focused.
  await DiffView.setDiffMode('inline')
  const inlineEditor = Locator('.InlineDiffEditor')
  await expect(inlineEditor).toBeVisible()
  await expect(cursor).toHaveCount(1)
  await expect(cursor).toHaveCSS('visibility', 'hidden')
}
