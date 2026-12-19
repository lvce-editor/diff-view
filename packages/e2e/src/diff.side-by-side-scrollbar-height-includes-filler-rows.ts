import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.side-by-side-scrollbar-height-includes-filler-rows'

// Ten inserted rows at the top add filler rows on the left, and the ten deleted rows at the end
// add filler rows on the right. The scrollable height must cover all of them so that both last rows can be reached.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const shared = Array.from({ length: 50 }, (_, index) => `shared ${index + 1}`)
  const topNew = Array.from({ length: 10 }, (_, index) => `top new ${index + 1}`)
  const endOld = Array.from({ length: 10 }, (_, index) => `end old ${index + 1}`)
  await FileSystem.writeFile(`${tmpDir}/before.txt`, [...shared, ...endOld].join('\n'))
  await FileSystem.writeFile(`${tmpDir}/after.txt`, [...topNew, ...shared, 'end new 1'].join('\n'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)

  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.handleWheel', 0, 9999)
  await expect(leftRows).toContainText('end old 10')
  await expect(rightRows).toContainText('end new 1')
}
