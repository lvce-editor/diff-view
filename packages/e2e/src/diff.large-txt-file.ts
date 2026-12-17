import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.large-txt-file'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  // arrange
  const fixtureUrl = import.meta.resolve('../fixtures/large-text-file')
  const tmpDir = await FileSystem.loadFixture(fixtureUrl)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const beforeDeletion = Locator('.EditorRow.Deletion')
  await expect(beforeDeletion).toHaveText('a')

  const afterInsertion = Locator('.EditorRow.Insertion')
  await expect(afterInsertion).toHaveText('b')
}
