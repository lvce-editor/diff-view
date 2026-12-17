import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-css'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/left.css`,
    `.button {
  color: red;
}
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/right.css`,
    `.button {
  color: blue;
}
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/left.css`, `${tmpDir}/right.css`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('.button')
  await expect(contentLeft).toContainText('color: red')
  await expect(contentRight).toContainText('.button')
  await expect(contentRight).toContainText('color: blue')
  // await expect(contentLeft.locator('.Token.CssSelectorClass')).toHaveCount(1)
  // await expect(contentRight.locator('.Token.CssSelectorClass')).toHaveCount(1)
  // await expect(contentLeft.locator('.Token.CssPropertyName')).toHaveCount(1)
  // await expect(contentRight.locator('.Token.CssPropertyName')).toHaveCount(1)
  // await expect(contentLeft.locator('.Token.CssPropertyValue')).toHaveCount(1)
  // await expect(contentRight.locator('.Token.CssPropertyValue')).toHaveCount(1)
}
