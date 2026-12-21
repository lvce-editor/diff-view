import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'diff.search-typing-fast-keeps-every-key-inline-mode'

// The delay between keys is what this test is about, so it cannot wait for an observable condition instead.
const wait = async (milliseconds: number): Promise<void> => {
  await new Promise((resolve) => {
    // eslint-disable-next-line e2e/no-timeouts -- simulates typing at a fixed speed
    setTimeout(resolve, milliseconds)
  })
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, KeyBoard, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before.txt`, 'const weight = 1\nconst total = weight * 2')
  await FileSystem.writeFile(`${tmpDir}/after.txt`, 'const weight = 2\nconst total = weight * 2')
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before.txt`, `${tmpDir}/after.txt`)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('DiffView.setDiffMode', 'inline')

  await Command.execute('DiffView.handleClickRightSide')
  await KeyBoard.press('Control+f')
  const searchInput = Locator('.DiffSearchInput')
  const matchCount = Locator('.DiffSearchMatchCount')
  const matches = Locator('.InlineDiffEditor .DiffSearchMatch')
  await expect(searchInput).toBeFocused()

  // After a key press the search input holds everything typed so far. Keys are sent without waiting for the previous
  // one, so they arrive while earlier queries are still being searched and rendered.
  let typed = ''
  const typeFast = async (text: string, keyInterval: number): Promise<void> => {
    const pending: Promise<unknown>[] = []
    for (const char of text) {
      typed += char
      pending.push(searchInput.type(typed))
      await wait(keyInterval)
    }
    await Promise.all(pending)
  }

  await typeFast('weight', 5)
  await expect(searchInput).toHaveValue('weight')

  await typeFast(' * 2', 20)
  await expect(searchInput).toHaveValue('weight * 2')
  // Inline mode shows the unchanged line once.
  await expect(matchCount).toHaveText('1 of 1')
  await expect(matches).toHaveCount(1)
}
