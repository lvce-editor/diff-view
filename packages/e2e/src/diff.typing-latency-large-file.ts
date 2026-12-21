import type { Test } from '@lvce-editor/test-with-playwright'

// The latency budget is for Chromium, the engine of the Electron app. In Firefox and WebKit the test
// harness alone takes 25 to 55 ms per typed key.
export const skip = ['firefox', 'webkit']

export const name = 'diff.typing-latency-large-file'

// Like the typing measurement of docs/vscode-comparison/scripts/measure.js: 10 keys typed 250 ms apart into a
// 10,000-line file. At this pace the debounced re-diff and re-tokenization of each key run between the keys,
// so this also checks that applying their results does not delay the next key.
const lineCount = 10_000
const keyInterval = 250
const maxMedianLatency = 100

const getContent = (changed: string): string => {
  return Array.from({ length: lineCount }, (_, index) => `export const value${index} = ${index} // ${index % 100 === 0 ? changed : 'same'}`).join(
    '\n',
  )
}

const getMedian = (values: readonly number[]): number => {
  const sorted = values.toSorted((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

// The typing pace is what this test is about, so it cannot wait for an observable condition instead.
const wait = async (milliseconds: number): Promise<void> => {
  await new Promise((resolve) => {
    // eslint-disable-next-line e2e/no-timeouts -- simulates typing at 250 ms per key
    setTimeout(resolve, milliseconds)
  })
}

export const test: Test = async ({ Command, DiffView, expect, FileSystem, Locator }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/before-latency.ts`, getContent('before'))
  await FileSystem.writeFile(`${tmpDir}/after-latency.ts`, getContent('after'))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  await DiffView.open(`${tmpDir}/before-latency.ts`, `${tmpDir}/after-latency.ts`)

  const input = Locator('.DiffEditorInput')
  const firstRow = Locator('.DiffEditorContentRight .DiffEditorRows .EditorRow').nth(0)
  await expect(firstRow).toHaveText('export const value0 = 0 // after')
  await DiffView.handleClickAt(100_000, 0, 'DiffEditorRows')
  await expect(input).toBeFocused()

  const latencies: number[] = []
  let typed = ''
  for (const char of 'abcdefghij') {
    typed += char
    const start = performance.now()
    // The input holds the text typed since the cursor was placed, so typing one more key sets it to all typed text.
    await input.type(typed)
    await expect(firstRow).toHaveText(`export const value0 = 0 // after${typed}`)
    const latency = performance.now() - start
    latencies.push(latency)
    await wait(Math.max(0, keyInterval - latency))
  }

  const median = getMedian(latencies)
  if (median > maxMedianLatency) {
    throw new Error(
      `expected a median typing latency of at most ${maxMedianLatency} ms, but it was ${Math.round(median)} ms (${latencies.map(Math.round).join(', ')})`,
    )
  }
}
