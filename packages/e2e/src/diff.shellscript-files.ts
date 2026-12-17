import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.shellscript-files'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/left.sh`,
    `#!/bin/sh

if true; then
  echo left
fi
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/right.sh`,
    `#!/bin/sh

if true; then
  echo right
fi
`,
  )

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await DiffView.open(`${tmpDir}/left.sh`, `${tmpDir}/right.sh`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(beforePane).toContainText('echo left')
  await expect(afterPane).toContainText('echo right')
  // await expect(beforePane.locator('.Token.Keyword')).toHaveCount(3)
  // await expect(afterPane.locator('.Token.Keyword')).toHaveCount(3)
}
