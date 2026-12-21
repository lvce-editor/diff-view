import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.both-files-not-found'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const beforeError = Locator('.DiffEditorContentLeft .DiffEditorErrorMessage')
  const afterError = Locator('.DiffEditorContentRight .DiffEditorErrorMessage')
  const errorStacks = Locator('.DiffEditorErrorStack')

  await expect(beforeError).toBeVisible()
  await expect(afterError).toBeVisible()
  await expect(errorStacks).toHaveCount(2)
  // await expect(errorStackLinks).toHaveCount(2)
}
