import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.filler-rows-keep-context-aligned'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'shared one\nshared two')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'shared one\nnew one\nnew two\nshared two')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  // The two inserted rows on the right are matched by one filler block of two rows (2 x 20px) on the left,
  // so the context line "shared two" lands on the same visual row on both sides.
  const leftFiller = Locator('.DiffEditorContentLeft .DiffEditorLineNumberEmpty.Height-40')
  await expect(leftFiller).toHaveCount(1)
  const locator1 = Locator('.DiffEditorContentLeft .EditorRow', { hasText: 'shared two' })
  await expect(locator1).toHaveCount(1)
  const locator2 = Locator('.DiffEditorContentRight .EditorRow', { hasText: 'shared two' })
  await expect(locator2).toHaveCount(1)
}
