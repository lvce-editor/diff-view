import { beforeEach, expect, jest, test } from '@jest/globals'
import { RpcId } from '@lvce-editor/constants'
import { DiffWorker, ExtensionManagementWorker, FileSystemWorker, RendererWorker, SyntaxHighlightingWorker } from '@lvce-editor/rpc-registry'
import { registerMockRpc } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'
import { VisibleLineType } from '../src/parts/VisibleLine/VisibleLine.ts'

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

beforeEach(() => {
  RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (): Promise<undefined> => undefined,
    }),
  )
})

test('loadContent loads both sides of an inline diff uri', async (): Promise<void> => {
  const fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri === 'file:///tmp/after.txt') {
        return 'after-content\nsecond-line'
      }
      throw new Error(`unexpected params: ${uri}`)
    },
  })
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      expect([beforeLines, afterLines]).toStrictEqual([['before-content'], ['after-content', 'second-line']])
      return [
        { leftIndex: 0, rightIndex: 0, type: 2 },
        { leftIndex: 0, rightIndex: 0, type: 1 },
        { leftIndex: 0, rightIndex: 1, type: 1 },
      ]
    },
  })

  const state = {
    ...createDefaultState(),
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'inline-diff://data://before-content<->/tmp/after.txt',
  }

  const result = await loadContent(state, { minLineY: 1 })

  expect(diffWorkerRpc.invocations).toStrictEqual([
    ['Diff.diffInline', ['before-content'], ['after-content', 'second-line'], { ignoreTrimWhitespace: false }],
  ])
  expect(fileSystemWorkerRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///tmp/after.txt']])
  expect(result).toMatchObject({
    contentLeft: 'before-content',
    contentRight: 'after-content\nsecond-line',
    deltaY: 0,
    errorLeftCodeFrame: '',
    errorLeftMessage: '',
    errorLeftStack: '',
    errorRightCodeFrame: '',
    errorRightMessage: '',
    errorRightStack: '',
    finalDeltaY: 0,
    gutterWidthVariable: 9,
    initial: false,
    inlineChanges: [
      { leftIndex: 0, rightIndex: 0, type: 2 },
      { leftIndex: 0, rightIndex: 0, type: 1 },
      { leftIndex: 0, rightIndex: 1, type: 1 },
    ],
    maxLineY: 2,
    minLineY: 0,
    renderModeLeft: 'text',
    renderModeRight: 'text',
    scrollBarActive: false,
    scrollBarHeight: 60,
    totalLineCount: 2,
    totalLineCountLeft: 1,
    totalLineCountRight: 2,
    uriLeft: 'data://before-content',
    uriRight: '/tmp/after.txt',
    visibleLinesLeft: [
      {
        lineNumber: 1,
        tokens: [
          { text: 'be', type: 'DiffToken--changed DiffToken--removed' },
          { text: 'f', type: '' },
          { text: 'or', type: 'DiffToken--changed DiffToken--removed' },
          { text: 'e-content', type: '' },
        ],
        type: VisibleLineType.Removed,
      },
      {
        lineNumber: -1,
        tokens: [],
        type: VisibleLineType.Normal,
      },
    ],
    visibleLinesRight: [
      {
        lineNumber: 1,
        tokens: [
          { text: 'aft', type: 'DiffToken--changed DiffToken--inserted' },
          { text: 'er-content', type: '' },
        ],
        type: VisibleLineType.Added,
      },
      {
        lineNumber: 2,
        tokens: [{ text: 'second-line', type: '' }],
        type: VisibleLineType.Added,
      },
    ],
  })
})

test('loadContent stores pane load errors instead of throwing', async (): Promise<void> => {
  const error = new Error('file not found: /tmp/missing.txt')
  Object.defineProperty(error, 'stack', {
    value: 'Error: file not found: /tmp/missing.txt\n    at read missing file',
  })
  const errorWorkerRpc = registerMockRpc(RpcId.ErrorWorker, {
    'Errors.prepare': async (value: unknown): Promise<unknown> => {
      expect(value).toBe(error)
      return {
        codeFrame: '> 1 | missing()\n    | ^^^^^^^',
        message: 'file not found: /tmp/missing.txt',
        stack: 'Error: file not found: /tmp/missing.txt\n    at read missing file',
      }
    },
  })
  const fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri === 'file:///tmp/missing.txt') {
        throw error
      }
      throw new Error(`unexpected params: ${uri}`)
    },
  })
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      throw new Error('should not invoke diff worker when a pane fails to load')
    },
  })

  const state = {
    ...createDefaultState(),
    height: 40,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'inline-diff://data://before-content<->/tmp/missing.txt',
  }

  const result = await loadContent(state, { minLineY: 0 })

  expect(errorWorkerRpc.invocations).toStrictEqual([['Errors.prepare', error]])
  expect(fileSystemWorkerRpc.invocations).toStrictEqual([['FileSystem.readFile', 'file:///tmp/missing.txt']])
  expect(diffWorkerRpc.invocations).toStrictEqual([])
  expect(result).toMatchObject({
    contentLeft: 'before-content',
    contentRight: '',
    deltaY: 0,
    errorLeftCodeFrame: '',
    errorLeftMessage: '',
    errorLeftStack: '',
    errorRightCodeFrame: '> 1 | missing()\n    | ^^^^^^^',
    errorRightMessage: 'file not found: /tmp/missing.txt',
    errorRightStack: 'Error: file not found: /tmp/missing.txt\n    at read missing file',
    finalDeltaY: 100,
    initial: false,
    maxLineY: 2,
    minLineY: 0,
    scrollBarActive: true,
    scrollBarHeight: 30,
    totalLineCountLeft: 1,
    totalLineCountRight: 7,
    uriLeft: 'data://before-content',
    uriRight: '/tmp/missing.txt',
  })
})

test('loadContent sets image render mode when a side has an image extension', async (): Promise<void> => {
  const createObjectUrlMock = jest.spyOn(URL, 'createObjectURL').mockReturnValue('blob:before.png')
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => {
      throw new Error('should not invoke diff worker for image panes')
    },
  })
  const fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<unknown> => {
      if (uri === 'file:///tmp/before.png') {
        return 'binary-image-content'
      }
      if (uri === 'file:///tmp/after.txt') {
        return 'after-content\nsecond-line'
      }
      throw new Error(`unexpected params: ${uri}`)
    },
    'FileSystem.readFileAsBuffer': async (uri: string): Promise<unknown> => {
      if (uri === '/tmp/before.png') {
        return new Uint8Array([1, 2, 3])
      }
      throw new Error(`unexpected params: ${uri}`)
    },
  })

  const state = {
    ...createDefaultState(),
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'inline-diff:///tmp/before.png<->/tmp/after.txt',
  }

  const result = await loadContent(state, { minLineY: 0 })

  expect(diffWorkerRpc.invocations).toStrictEqual([])
  expect(fileSystemWorkerRpc.invocations).toStrictEqual([
    ['FileSystem.readFile', 'file:///tmp/before.png'],
    ['FileSystem.readFile', 'file:///tmp/after.txt'],
    ['FileSystem.readFileAsBuffer', '/tmp/before.png'],
  ])
  expect(result).toMatchObject({
    contentLeft: 'binary-image-content',
    contentRight: 'after-content\nsecond-line',
    errorLeftCodeFrame: '',
    errorLeftMessage: '',
    errorLeftStack: '',
    errorRightCodeFrame: '',
    errorRightMessage: '',
    errorRightStack: '',
    imageSrcLeft: 'blob:before.png',
    imageSrcRight: '',
    maxLineY: 2,
    renderModeLeft: 'image',
    renderModeRight: 'text',
    scrollBarHeight: 60,
    totalLineCount: 2,
    totalLineCountLeft: 1,
    totalLineCountRight: 2,
    uriLeft: '/tmp/before.png',
    uriRight: '/tmp/after.txt',
  })
  createObjectUrlMock.mockRestore()
})

test('loadContent expands total line count for inline mode when replacements split into deletion and insertion rows', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      expect([beforeLines, afterLines]).toStrictEqual([
        ['same', 'before', 'shared'],
        ['same', 'after', 'shared'],
      ])
      return [
        { leftIndex: 0, rightIndex: 0, type: 0 },
        { leftIndex: 1, rightIndex: 1, type: 2 },
        { leftIndex: 1, rightIndex: 1, type: 1 },
        { leftIndex: 2, rightIndex: 2, type: 0 },
      ]
    },
  })
  const fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri === 'file:///tmp/before.txt') {
        return 'same\nbefore\nshared'
      }
      if (uri === 'file:///tmp/after.txt') {
        return 'same\nafter\nshared'
      }
      throw new Error(`unexpected params: ${uri}`)
    },
  })

  const state = {
    ...createDefaultState(),
    diffMode: 'inline' as const,
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'inline-diff:///tmp/before.txt<->/tmp/after.txt',
  }

  const result = await loadContent(state, { minLineY: 0 })

  expect(diffWorkerRpc.invocations).toStrictEqual([
    ['Diff.diffInline', ['same', 'before', 'shared'], ['same', 'after', 'shared'], { ignoreTrimWhitespace: false }],
  ])
  expect(fileSystemWorkerRpc.invocations).toStrictEqual([
    ['FileSystem.readFile', 'file:///tmp/before.txt'],
    ['FileSystem.readFile', 'file:///tmp/after.txt'],
  ])
  expect(result).toMatchObject({
    contentLeft: 'same\nbefore\nshared',
    contentRight: 'same\nafter\nshared',
    diffMode: 'inline',
    finalDeltaY: 20,
    maxLineY: 3,
    minLineY: 0,
    totalLineCount: 4,
    visibleLinesLeft: [
      {
        lineNumber: 1,
        tokens: [{ text: 'same', type: '' }],
        type: VisibleLineType.Normal,
      },
      {
        lineNumber: 2,
        tokens: [
          { text: 'be', type: 'DiffToken--changed DiffToken--removed' },
          { text: 'f', type: '' },
          { text: 'or', type: 'DiffToken--changed DiffToken--removed' },
          { text: 'e', type: '' },
        ],
        type: VisibleLineType.Removed,
      },
      {
        lineNumber: 3,
        tokens: [{ text: 'shared', type: '' }],
        type: VisibleLineType.Normal,
      },
    ],
    visibleLinesRight: [
      {
        lineNumber: 1,
        tokens: [{ text: 'same', type: '' }],
        type: VisibleLineType.Normal,
      },
      {
        lineNumber: 2,
        tokens: [
          { text: 'aft', type: 'DiffToken--changed DiffToken--inserted' },
          { text: 'er', type: '' },
        ],
        type: VisibleLineType.Added,
      },
      {
        lineNumber: 3,
        tokens: [{ text: 'shared', type: '' }],
        type: VisibleLineType.Normal,
      },
    ],
  })
})

test('loadContent resolves language ids and tokenizes both panes when syntax metadata is available', async (): Promise<void> => {
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (beforeLines: readonly string[], afterLines: readonly string[]): Promise<readonly unknown[]> => {
      expect([beforeLines, afterLines]).toStrictEqual([['const left = 1'], ['const right = 2']])
      return [{ leftIndex: 0, rightIndex: 0, type: 0 }]
    },
  })
  const extensionManagementWorkerRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.getLanguages': async (platform: number, assetDir: string): Promise<readonly unknown[]> => {
      expect([platform, assetDir]).toStrictEqual([7, '/tmp/assets'])
      return [
        {
          extensions: ['.ts'],
          id: 'typescript',
          tokenize: '/remote/extensions/builtin.language-basics-typescript/src/tokenizeTypeScript.js',
        },
      ]
    },
  })
  const fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri === 'file:///tmp/left.ts') {
        return 'const left = 1'
      }
      if (uri === 'file:///tmp/right.ts') {
        return 'const right = 2'
      }
      throw new Error(`unexpected params: ${uri}`)
    },
  })
  const syntaxHighlightingWorkerRpc = {
    dispose: async (): Promise<void> => {},
    invocations: [] as unknown[][],
    invoke: async (method: string, ...params: readonly unknown[]): Promise<unknown> => {
      syntaxHighlightingWorkerRpc.invocations = [...syntaxHighlightingWorkerRpc.invocations, [method, ...params]]
      if (method === 'Tokenizer.load') {
        return undefined
      }
      if (method === 'Tokenizer.tokenizeCodeBlock') {
        const [codeBlock] = params
        if (codeBlock === 'const left = 1') {
          return [['const', 'Token Keyword', ' left = 1', 'Token Text']]
        }
        if (codeBlock === 'const right = 2') {
          return [['const', 'Token Keyword', ' right = 2', 'Token Text']]
        }
      }
      throw new Error(`unexpected method: ${method}`)
    },
    invokeAndTransfer: async (): Promise<void> => {},
    send: (): void => {},
  }
  SyntaxHighlightingWorker.set(syntaxHighlightingWorkerRpc)

  const state = {
    ...createDefaultState(),
    assetDir: '/tmp/assets',
    height: 40,
    itemHeight: 20,
    minimumSliderSize: 30,
    platform: 7,
    uri: 'inline-diff:///tmp/left.ts<->/tmp/right.ts',
  }

  const result = await loadContent(state, { minLineY: 0 })

  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['const left = 1'], ['const right = 2'], { ignoreTrimWhitespace: false }]])
  expect(extensionManagementWorkerRpc.invocations).toStrictEqual([['Extensions.getLanguages', 7, '/tmp/assets']])
  expect(fileSystemWorkerRpc.invocations).toStrictEqual([
    ['FileSystem.readFile', 'file:///tmp/left.ts'],
    ['FileSystem.readFile', 'file:///tmp/right.ts'],
  ])
  expect(syntaxHighlightingWorkerRpc.invocations).toStrictEqual([
    ['Tokenizer.load', 'typescript', '/remote/extensions/builtin.language-basics-typescript/src/tokenizeTypeScript.js'],
    [
      'Tokenizer.tokenizeCodeBlock',
      'const left = 1',
      'typescript',
      '/remote/extensions/builtin.language-basics-typescript/src/tokenizeTypeScript.js',
    ],
    [
      'Tokenizer.tokenizeCodeBlock',
      'const right = 2',
      'typescript',
      '/remote/extensions/builtin.language-basics-typescript/src/tokenizeTypeScript.js',
    ],
  ])
  expect(result).toMatchObject({
    languageIdLeft: 'typescript',
    languageIdRight: 'typescript',
    tokenizedLinesLeft: [['const', 'Token Keyword', ' left = 1', 'Token Text']],
    tokenizedLinesRight: [['const', 'Token Keyword', ' right = 2', 'Token Text']],
  })
})

test.each([
  [600, 'inline'],
  [1200, 'side-by-side'],
] as const)('loadContent opens a diff uri at editor width %i in %s mode', async (width, expectedDiffMode): Promise<void> => {
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      if (uri === 'file:///tmp/after.txt') {
        return 'after-content'
      }
      throw new Error(`unexpected params: ${uri}`)
    },
  })
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [
      { leftIndex: 0, rightIndex: 0, type: 2 },
      { leftIndex: 0, rightIndex: 0, type: 1 },
    ],
  })

  const state = {
    ...createDefaultState(),
    height: 60,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'diff://data://before-content<->/tmp/after.txt',
    width,
  }

  const result = await loadContent(state, undefined)

  expect(result.diffMode).toBe(expectedDiffMode)
})

test.each([
  [undefined, 'side-by-side', false],
  [true, 'side-by-side', false],
  [false, 'inline', true],
] as const)(
  'loadContent opens a wide diff with diffEditor.renderSideBySide %p in %s mode',
  async (renderSideBySide, expectedDiffMode, expectedDiffModeExplicit): Promise<void> => {
    using _rendererWorkerRpc = RendererWorker.registerMockRpc(
      withPreferencesGetMany({
        'Preferences.get': async (key: string): Promise<unknown> => (key === 'diffEditor.renderSideBySide' ? renderSideBySide : undefined),
      }),
    )
    using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
      'FileSystem.readFile': async (): Promise<string> => 'after-content',
    })
    using _diffWorkerRpc = DiffWorker.registerMockRpc({
      'Diff.diffInline': async (): Promise<readonly unknown[]> => [
        { leftIndex: 0, rightIndex: 0, type: 2 },
        { leftIndex: 0, rightIndex: 0, type: 1 },
      ],
    })

    const state = {
      ...createDefaultState(),
      height: 60,
      itemHeight: 20,
      minimumSliderSize: 30,
      uri: 'diff://data://before-content<->/tmp/after.txt',
      width: 1600,
    }

    const result = await loadContent(state, undefined)

    expect(result.diffMode).toBe(expectedDiffMode)
    expect(result.diffModeExplicit).toBe(expectedDiffModeExplicit)
  },
)

test('loadContent collapses unchanged regions when diffEditor.hideUnchangedRegions.enabled is set', async (): Promise<void> => {
  const before = Array.from({ length: 20 }, (_, index) => `line ${index + 1}`)
  const after = before.map((line, index) => (index === 9 ? 'changed' : line))
  using rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (key: string): Promise<boolean | undefined> => (key === 'diffEditor.hideUnchangedRegions.enabled' ? true : undefined),
    }),
  )
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => after.join('\n'),
  })
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [
      ...Array.from({ length: 9 }, (_, index) => ({ leftIndex: index, rightIndex: index, type: 0 })),
      { leftIndex: 9, rightIndex: 9, type: 2 },
      { leftIndex: 9, rightIndex: 9, type: 1 },
      ...Array.from({ length: 10 }, (_, index) => ({ leftIndex: index + 10, rightIndex: index + 10, type: 0 })),
    ],
  })

  const state = {
    ...createDefaultState(),
    height: 400,
    itemHeight: 20,
    uri: `inline-diff://data://${before.join('\n')}<->/tmp/after.txt`,
  }

  const result = await loadContent(state, undefined)

  expect(rendererWorkerRpc.invocations).toStrictEqual([
    ['Preferences.get', 'diffEditor.hideUnchangedRegions.enabled'],
    ['Preferences.getMany', ['editor.fontFamily', 'editor.fontSize', 'editor.letterSpacing', 'editor.lineHeight']],
    ['Preferences.getMany', ['diffEditor.maxFileSize', 'diffEditor.maxComputationTime']],
    ['Preferences.get', 'diffEditor.renderIndicators'],
    ['Preferences.get', 'diffEditor.renderSideBySide'],
    ['Preferences.get', 'diffEditor.wordWrap'],
    ['Preferences.get', 'editor.wordWrap'],
  ])
  expect(result.hideUnchangedRegions).toBe(true)
  // 6 hidden + 3 context + 1 changed row + 3 context + 7 hidden
  expect(result.totalLineCount).toBe(9)
  expect(result.visibleLinesRight.map((line) => line.lineNumber)).toStrictEqual([-1, 7, 8, 9, 10, 11, 12, 13, -1])
  expect(result.visibleLinesRight[0]).toStrictEqual({ lineNumber: -1, tokens: [{ text: '6 hidden lines', type: '' }], type: VisibleLineType.Hidden })
  expect(result.visibleLinesRight[8].tokens).toStrictEqual([{ text: '7 hidden lines', type: '' }])
})

const createDistantChangeFixture = (): {
  readonly contentLeft: string
  readonly contentRight: string
  readonly inlineChanges: readonly { readonly leftIndex: number; readonly rightIndex: number; readonly type: number }[]
} => {
  const linesLeft = Array.from({ length: 100 }, (_, index) => `line ${index}`)
  const linesRight = linesLeft.map((line, index) => (index === 50 ? 'changed 50' : line))
  const inlineChanges = []
  for (let index = 0; index < 50; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
  }
  inlineChanges.push({ leftIndex: 50, rightIndex: 50, type: 2 }, { leftIndex: 50, rightIndex: 50, type: 1 })
  for (let index = 51; index < 100; index++) {
    inlineChanges.push({ leftIndex: index, rightIndex: index, type: 0 })
  }
  return { contentLeft: linesLeft.join('\n'), contentRight: linesRight.join('\n'), inlineChanges }
}

const registerDistantChangeMocks = (): void => {
  const { contentLeft, contentRight, inlineChanges } = createDistantChangeFixture()
  FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => {
      return uri.includes('after') ? contentRight : contentLeft
    },
  })
  DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => inlineChanges,
  })
}

test('loadContent reveals the first change of a fresh diff with a third of the viewport above it', async (): Promise<void> => {
  registerDistantChangeMocks()
  const state = {
    ...createDefaultState(),
    height: 600,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'diff://file:///tmp/before.txt<->/tmp/after.txt',
  }
  const result = await loadContent(state, undefined)
  expect(result).toMatchObject({ deltaY: 800, maxLineY: 70, minLineY: 40 })
})

test('loadContent keeps a restored deltaY instead of revealing the first change', async (): Promise<void> => {
  registerDistantChangeMocks()
  const state = {
    ...createDefaultState(),
    height: 100,
    itemHeight: 20,
    minimumSliderSize: 30,
    uri: 'diff://file:///tmp/before.txt<->/tmp/after.txt',
  }
  const result = await loadContent(state, { deltaY: 200 })
  expect(result).toMatchObject({ deltaY: 200, minLineY: 10 })
})

test('loadContent keeps unsaved edits of the modified side when the diff view is reloaded', async (): Promise<void> => {
  FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (): Promise<string> => 'changed on disk',
  })
  const diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => [],
  })
  const state = {
    ...createDefaultState(),
    byteOrderMarkRight: true,
    contentLeft: 'before',
    contentRight: 'after\nunsaved',
    diffMode: 'inline' as const,
    diffModeExplicit: true,
    initial: false,
    lineEndingRight: '\r\n',
    modified: true,
    savedContentRight: 'after',
    uri: 'diff://data://before-on-disk<->/tmp/after.txt',
  }

  const result = await loadContent(state, { deltaY: 0, inputValue: '', maxLineY: 0, minLineY: 0, root: '' })

  expect(diffWorkerRpc.invocations).toStrictEqual([['Diff.diffInline', ['before-on-disk'], ['after', 'unsaved'], { ignoreTrimWhitespace: false }]])
  expect(result).toMatchObject({
    byteOrderMarkRight: true,
    contentLeft: 'before-on-disk',
    contentRight: 'after\nunsaved',
    diffMode: 'inline',
    lineEndingRight: '\r\n',
    modified: true,
    savedContentRight: 'after',
  })
})
