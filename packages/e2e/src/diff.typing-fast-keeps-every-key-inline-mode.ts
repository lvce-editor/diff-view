import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.typing-fast-keeps-every-key-inline-mode'

// The delay between keys is what this test is about, so it cannot wait for an observable condition instead.
const wait = async (milliseconds: number): Promise<void> => {
  await new Promise((resolve) => {
    // eslint-disable-next-line e2e/no-timeouts -- simulates typing at a fixed speed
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
  await Command.execute('DiffView.setDiffMode', 'inline')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setCursorPosition', 0, 1)

  const input = Locator('.InlineDiffEditor .DiffEditorInput')
  const typedRow = Locator('.InlineDiffEditor .DiffEditorRows .EditorRow.Insertion').nth(0)

  // Each key sets the textarea to only its character, like a key that arrives after a render reset the textarea to
  // an older value. Keys are sent without waiting for the previous one, so they arrive while earlier edits render.
  const typeFast = async (text: string, keyInterval: number): Promise<void> => {
    const pending: Promise<unknown>[] = []
    for (const char of text) {
      pending.push(input.type(char))
      await wait(keyInterval)
    }
    await Promise.all(pending)
  }

  const first = 'abcdefghijklmnopqrstuvwxyz0123456789ABCD'
  await typeFast(first, 5)
  await expect(typedRow).toHaveText(first)

  const second = 'EFGHIJKLMNOPQRSTUVWXYZ9876543210zyxwvuts'
  await typeFast(second, 20)
  await expect(typedRow).toHaveText(`${first}${second}`)
}
