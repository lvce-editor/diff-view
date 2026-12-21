import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-markdown'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/file-1.md`,
    `# Project Notes

- left item
- shared item

This is the left document.
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/file-2.md`,
    `# Project Notes

- right item
- shared item

This is the right document.
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.md`, `${tmpDir}/file-2.md`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('Project Notes')
  await expect(contentLeft).toContainText('left item')
  await expect(contentLeft).toContainText('shared item')
  await expect(contentLeft).toContainText('This is the left document.')
  await expect(contentRight).toContainText('Project Notes')
  await expect(contentRight).toContainText('right item')
  await expect(contentRight).toContainText('shared item')
  await expect(contentRight).toContainText('This is the right document.')
}
