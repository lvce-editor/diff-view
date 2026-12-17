import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.css-ambiguous-selector'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/before.css`,
    `.button {
  color: red;
}

.button {
  color: blue;
}
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/after.css`,
    `.button {
  color: red;
}

.button {
  color: blue;
  background: white;
}
`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.css`, `${tmpDir}/after.css`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(beforePane).toContainText('.button')
  await expect(afterPane).toContainText('.button')
  await expect(afterPane).toContainText('background: white')
  // TODO
  // await expect(insertedRows).toHaveCount(1)
  // await expect(insertedRows).toHaveText('background: white;')
}
