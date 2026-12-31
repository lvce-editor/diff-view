import { beforeEach, expect, test } from '@jest/globals'
import { DiffWorker, FileSystemWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { DiffViewState } from '../src/parts/DiffViewState/DiffViewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'
import * as ScrollPositionCache from '../src/parts/ScrollPositionCache/ScrollPositionCache.ts'

// getMany answers each key through the Preferences.get handler, so the batched typography and limits reads resolve as before.
const withPreferencesGetMany = <T extends Readonly<Record<string, unknown>>>(
  commands: T,
): T & { readonly 'Preferences.getMany': (keys: readonly string[]) => Promise<unknown[]> } => {
  const get = commands['Preferences.get'] as ((key: string) => unknown) | undefined
  return {
    ...commands,
    async 'Preferences.getMany'(keys: readonly string[]): Promise<unknown[]> {
      return Promise.all(keys.map(async (key) => get?.(key)))
    },
  }
}

const uri = 'diff://file:///tmp/before.txt<->/tmp/after.txt'

const linesLeft = Array.from({ length: 100 }, (_, index) => `line ${index}`)
const linesRight = linesLeft.map((line, index) => (index === 50 ? 'changed 50' : line))
const contentLeft = linesLeft.join('\n')
const contentRight = linesRight.join('\n')

const getInlineChanges = (): readonly { readonly leftIndex: number; readonly rightIndex: number; readonly type: number }[] => {
  const inlineChanges = []
  for (let index = 0; index < 50; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
  }
  inlineChanges.push({ leftIndex: 50, rightIndex: 50, type: 2 }, { leftIndex: 50, rightIndex: 50, type: 1 })
  for (let index = 51; index < 100; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
  }
  return inlineChanges
}

beforeEach(() => {
  ScrollPositionCache.clear()
  RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (): Promise<undefined> => undefined,
    }),
  )
  FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (fileUri: string): Promise<string> => {
      return fileUri.includes('after') ? contentRight : contentLeft
    },
  })
  DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => getInlineChanges(),
  })
})

const createState = (height = 100): DiffViewState => {
  return {
    ...createDefaultState(),
    height,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri,
  }
}

const rememberPosition = (minLineY: number, contentRightAtClose = contentRight): void => {
  const state = { ...createState(), contentLeft, contentRight: contentRightAtClose, deltaXLeft: 4, deltaXRight: 6, id: 1, initial: false, minLineY }
  ScrollPositionCache.remember(state, state)
}

test('loadContent returns to the remembered position when the same diff is opened again', async (): Promise<void> => {
  rememberPosition(80)
  const result = await loadContent(createState(), undefined)
  expect(result).toMatchObject({ deltaXLeft: 4, deltaXRight: 6, deltaY: 1600, maxLineY: 85, minLineY: 80 })
  expect(result.visibleLinesLeft[0].tokens.map((token) => token.text).join('')).toBe('line 80')
})

test('loadContent reveals the first change when the content changed since the diff was closed', async (): Promise<void> => {
  rememberPosition(80, 'different content')
  const result = await loadContent(createState(600), undefined)
  expect(result).toMatchObject({ deltaY: 800, minLineY: 40 })
})

test('loadContent reveals the first change of a diff that has no remembered position', async (): Promise<void> => {
  const result = await loadContent(createState(600), undefined)
  expect(result).toMatchObject({ deltaY: 800, minLineY: 40 })
})

test('loadContent prefers a restored session position over the remembered position', async (): Promise<void> => {
  rememberPosition(80)
  const result = await loadContent(createState(), { deltaY: 200 })
  expect(result).toMatchObject({ deltaY: 200, minLineY: 10 })
})

test('loadContent clamps the remembered position when the reopened editor is taller', async (): Promise<void> => {
  rememberPosition(95)
  // 101 rows (the replaced line takes two) of 20 px in a 400 px editor can scroll at most to row 81.
  const result = await loadContent(createState(400), undefined)
  expect(result).toMatchObject({ deltaY: 1620, minLineY: 81 })
})
