import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.inline-scrolling'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const content = Array.from({ length: 900 }, (_, index) => `shared line ${index + 1}`).join('\n')
  await FileSystem.writeFile(`${tmpDir}/before.txt`, `${content}\nbottom before`)
  await FileSystem.writeFile(`${tmpDir}/after.txt`, `${content}\nbottom after`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  const inlineRows = Locator('.InlineDiffEditor .DiffEditorRows')
  // The diff opens revealed at its first change, so assert that change before scrolling up to the top.
  await expect(inlineRows).toContainText('bottom before')
  await inlineRows.dispatchEvent('wheel', {
    bubbles: true,
    deltaMode: 0,
    deltaY: 9_999_999,
  } as unknown as string)

  await expect(inlineRows).toContainText('bottom before')
  await expect(inlineRows).toContainText('bottom after')

  await inlineRows.dispatchEvent('wheel', {
    bubbles: true,
    deltaMode: 0,
    deltaY: -9_999_999,
  } as unknown as string)

  await expect(inlineRows).toContainText('shared line 1')
}
