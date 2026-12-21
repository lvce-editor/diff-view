import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.edit-typing-20ms-delay'

// The delay between keys is what this test is about, so it cannot wait for an observable condition instead.
const wait = async (milliseconds: number): Promise<void> => {
  await new Promise((resolve) => {
    // eslint-disable-next-line e2e/no-timeouts -- simulates typing at 20 ms per key
    setTimeout(resolve, milliseconds)
  })
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'first line\nlast line')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'first line\n\nlast line')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 1)

  // Send one key every 20 ms without waiting for the previous edit to finish.
  const text = 'export const added = 42'
  const pending: Promise<unknown>[] = []
  for (const char of text) {
    pending.push(Command.execute('DiffView.handleBeforeInput', 'insertText', char))
    await wait(20)
  }
  await Promise.all(pending)

  const afterRows = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow')
  const secondRow = afterRows.nth(1)
  await expect(afterRows).toHaveCount(3)
  await expect(secondRow).toHaveText(text)
  await expect(secondRow).toHaveClass('Insertion')
}
