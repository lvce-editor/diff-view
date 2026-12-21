import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-row-text-has-no-prefix'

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
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const rows = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow')
  const firstRow = rows.nth(0)
  const secondRow = rows.nth(1)
  const thirdRow = rows.nth(2)
  const fourthRow = rows.nth(3)

  await expect(rows).toHaveCount(4)
  await expect(firstRow).toHaveText('same')
  await expect(secondRow).toHaveText('before')
  await expect(thirdRow).toHaveText('after')
  await expect(fourthRow).toHaveText('shared')
}
