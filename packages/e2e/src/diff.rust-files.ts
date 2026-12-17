import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.rust-files'

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/left.rs`,
    `pub fn greet() {
    let message = "hello";
    println!("{}", message);
}
`,
  )
  await FileSystem.writeFile(
    `${tmpDir}/right.rs`,
    `pub fn greet() {
    let message = "hello, world";
    println!("{}", message);
}
`,
  )

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  await DiffView.open(`${tmpDir}/left.rs`, `${tmpDir}/right.rs`)

  const beforePane = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const afterPane = Locator('.DiffEditorContentRight .DiffEditorRows')
  const beforeKeywords = beforePane.locator('.Token.Keyword')
  const afterKeywords = afterPane.locator('.Token.Keyword')

  await expect(beforePane).toContainText('pub fn greet() {')
  await expect(beforePane).toContainText('let message = "hello";')
  await expect(afterPane).toContainText('pub fn greet() {')
  await expect(afterPane).toContainText('let message = "hello, world";')
  await expect(beforeKeywords).toHaveCount(3)
  await expect(afterKeywords).toHaveCount(3)
}
