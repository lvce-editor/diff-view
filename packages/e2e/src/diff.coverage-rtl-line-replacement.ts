import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.coverage-rtl-line-replacement'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'الحالة: قديم')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'الحالة: جديد')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(leftRows).toHaveText('الحالة: قديم')
  await expect(rightRows).toHaveText('الحالة: جديد')
}
