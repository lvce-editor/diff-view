import type { Test } from '@lvce-editor/test-with-playwright'

// The latency budget is for Chromium, the engine of the Electron app. In Firefox and WebKit the test
// harness alone takes 25 to 55 ms per typed key, so typing correctness there is covered by
// diff.edit-fast-typing-large-file instead.
export const skip = ['firefox', 'webkit']

export const name = 'diff.typing-in-large-file-renders-immediately'

const lineCount = 10_000
const maxLatency = 100

// A TypeScript file with one changed line every 100 lines, starting with the first line, so typing re-diffs and re-tokenizes a large file.
const getContent = (changed: string): string => {
  return Array.from({ length: lineCount }, (_, index) => `export const value${index} = ${index} // ${index % 100 === 0 ? changed : 'same'}`).join(
    '\n',
  )
}

const getMedian = (values: readonly number[]): number => {
  const sorted = values.toSorted((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

// Each key must show up right away instead of after both 10,000-line files were re-diffed and re-tokenized.
export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-large.ts`, getContent('before'))
  await FileSystem.writeFile(`${tmpDir}/after-large.ts`, getContent('after'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-large.ts`, `${tmpDir}/after-large.ts`)

  const input = Locator('.DiffEditorInput')
  const firstRow = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow').nth(0)
  const firstOriginalRow = Locator('.DiffEditorContentLeft .DiffEditorRows .EditorRow').nth(0)
  await expect(firstRow).toHaveText('export const value0 = 0 // after')
  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()

  const latencies: number[] = []
  let typed = ''
  for (const char of 'abcdefg') {
    typed += char
    const start = performance.now()
    // The input holds the text typed since the cursor was placed, so typing one more key sets it to all typed text.
    await input.type(typed)
    await expect(firstRow).toHaveText(`export const value0 = 0 // after${typed}`)
    latencies.push(performance.now() - start)
  }

  const median = getMedian(latencies)
  if (median > maxLatency) {
    throw new Error(
      `expected typed characters to be visible within ${maxLatency} ms, but the median was ${Math.round(median)} ms (${latencies.map(Math.round).join(', ')})`,
    )
  }
  // The debounced re-diff keeps the edited line marked as changed.
  await expect(firstRow).toHaveClass('Insertion')
  await expect(firstOriginalRow).toHaveText('export const value0 = 0 // before')
}
