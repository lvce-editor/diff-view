import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'sample.diff-editor-pug'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/left.pug`,
    `doctype html
html
  body
    h1 Hello
    p Left
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/right.pug`,
    `doctype html
html
  body
    h1 Hello
    p Right
    ul
      li Item 1
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/left.pug`, `${tmpDir}/right.pug`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('h1 Hello')
  await expect(contentLeft).toContainText('p Left')
  await expect(contentRight).toContainText('p Right')
  await expect(contentRight).toContainText('li Item 1')
}
