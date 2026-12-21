import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.diff-editor-go'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/file-1.go`,
    `package main

func main() {
	value := 1
	_ = value
}`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/file-2.go`,
    `package main

func main() {
	value := 2
	_ = value
}`,
  )
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/file-1.go`, `${tmpDir}/file-2.go`)

  const contentLeft = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const contentRight = Locator('.DiffEditorContentRight .DiffEditorRows')

  await expect(contentLeft).toContainText('package main')
  await expect(contentLeft).toContainText('value := 1')
  await expect(contentRight).toContainText('package main')
  await expect(contentRight).toContainText('value := 2')
}
