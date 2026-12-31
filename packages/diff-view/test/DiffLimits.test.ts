import { expect, test } from '@jest/globals'
import { DiffWorker, FileSystemWorker, RendererWorker, SyntaxHighlightingWorker } from '@lvce-editor/rpc-registry'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getDiffEditorVirtualDom } from '../src/parts/GetDiffEditorVirtualDom/GetDiffEditorVirtualDom.ts'
import { defaultDiffLimits, getDiffLimits } from '../src/parts/GetDiffLimits/GetDiffLimits.ts'
import { getDiffNotice } from '../src/parts/GetDiffNotice/GetDiffNotice.ts'
import { getInlineDiffChangesWithTimeout } from '../src/parts/GetInlineDiffChangesWithTimeout/GetInlineDiffChangesWithTimeout.ts'
import { getSearchMatches } from '../src/parts/GetSearchMatches/GetSearchMatches.ts'
import { handleClickAction } from '../src/parts/HandleClickAction/HandleClickAction.ts'
import { isTooLargeErrorMessage } from '../src/parts/IsTooLargeErrorMessage/IsTooLargeErrorMessage.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'
import { setDiffMode } from '../src/parts/SetDiffMode/SetDiffMode.ts'
import { setHideUnchangedRegions } from '../src/parts/SetHideUnchangedRegions/SetHideUnchangedRegions.ts'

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

const changes = [
  { leftIndex: 0, rightIndex: 0, type: 2 },
  { leftIndex: 0, rightIndex: 0, type: 1 },
]

const getPreferences =
  (preferences: Readonly<Record<string, unknown>>) =>
  async (keys: readonly string[]): Promise<unknown[]> =>
    keys.map((key) => preferences[key])

test('getDiffLimits uses the VS Code defaults for missing or invalid settings', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<undefined> => undefined,
    'Preferences.getMany': getPreferences({ 'diffEditor.maxComputationTime': -1, 'diffEditor.maxFileSize': 'big' }),
  })

  expect(await getDiffLimits()).toStrictEqual(defaultDiffLimits)
  expect(defaultDiffLimits).toStrictEqual({ maxComputationTime: 5000, maxFileSize: 50 })
})

test('getDiffLimits reads both settings, where 0 disables a limit', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<undefined> => undefined,
    'Preferences.getMany': getPreferences({ 'diffEditor.maxComputationTime': 0, 'diffEditor.maxFileSize': 0.5 }),
  })

  expect(await getDiffLimits()).toStrictEqual({ maxComputationTime: 0, maxFileSize: 0.5 })
})

test('getDiffNotice reports sides above the size limit unless limits are ignored', (): void => {
  const content = 'x'.repeat(1025)
  // 0.001 MB is 1048.576 characters.
  expect(getDiffNotice('small', 'x'.repeat(1049), '', '', 0.001, false)).toBe('tooLarge')
  expect(getDiffNotice('x'.repeat(1049), 'small', '', '', 0.001, false)).toBe('tooLarge')
  expect(getDiffNotice(content, content, '', '', 0.001, false)).toBe('')
  expect(getDiffNotice('x'.repeat(1049), 'small', '', '', 0.001, true)).toBe('')
  expect(getDiffNotice('x'.repeat(1049), 'small', '', '', 0, false)).toBe('')
})

test('getDiffNotice reports provider errors about file size even when limits are ignored', (): void => {
  expect(getDiffNotice('', 'after', "Command's stdout was larger than 100000000 characters", '', 50, true)).toBe('providerTooLarge')
  expect(getDiffNotice('before', '', '', 'File size (3000000000) is greater than 2 GiB', 50, false)).toBe('providerTooLarge')
  expect(getDiffNotice('before', '', '', 'ENOENT: no such file or directory', 50, false)).toBe('')
})

test('isTooLargeErrorMessage recognizes common too large errors', (): void => {
  expect(isTooLargeErrorMessage('File too large')).toBe(true)
  expect(isTooLargeErrorMessage('stdout maxBuffer length exceeded')).toBe(true)
  expect(isTooLargeErrorMessage('Cannot create a string longer than 0x1fffffe8 characters')).toBe(true)
  expect(isTooLargeErrorMessage('')).toBe(false)
  expect(isTooLargeErrorMessage('permission denied')).toBe(false)
})

test('getInlineDiffChangesWithTimeout returns the changes without a limit', async (): Promise<void> => {
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => changes,
  })

  expect(await getInlineDiffChangesWithTimeout(['a'], ['b'], 0)).toStrictEqual(changes)
  expect(await getInlineDiffChangesWithTimeout(['a'], ['b'], 1000)).toStrictEqual(changes)
})

test('getInlineDiffChangesWithTimeout resolves to undefined when the diff takes too long', async (): Promise<void> => {
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': (): Promise<readonly unknown[]> => new Promise(() => {}),
  })

  expect(await getInlineDiffChangesWithTimeout(['a'], ['b'], 1)).toBeUndefined()
})

const createLoadState = (): ReturnType<typeof createDefaultState> => ({
  ...createDefaultState(),
  height: 100,
  itemHeight: 20,
  uri: 'inline-diff:///tmp/before.txt<->/tmp/after.txt',
  width: 1200,
})

const files: Readonly<Record<string, string>> = {
  'file:///tmp/after.txt': `${'b'.repeat(2000)}\nsecond`,
  'file:///tmp/before.txt': `${'a'.repeat(2000)}\nsecond`,
}

test('loadContent shows a too large notice instead of computing the diff', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<undefined> => undefined,
    'Preferences.getMany': getPreferences({ 'diffEditor.maxFileSize': 0.001 }),
  })
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => files[uri],
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => changes,
  })
  using syntaxHighlightingWorkerRpc = SyntaxHighlightingWorker.registerMockRpc({})

  const result = await loadContent(createLoadState(), undefined)

  expect(diffWorkerRpc.invocations).toStrictEqual([])
  expect(syntaxHighlightingWorkerRpc.invocations).toStrictEqual([])
  expect(result).toMatchObject({
    diffLimitsIgnored: false,
    diffNotice: 'tooLarge',
    inlineChanges: [],
    maxFileSize: 0.001,
    totalLineCount: 2,
  })
})

test('loadContent shows a timeout notice when the diff takes longer than diffEditor.maxComputationTime', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<undefined> => undefined,
    'Preferences.getMany': getPreferences({ 'diffEditor.maxComputationTime': 1 }),
  })
  using _fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => files[uri],
  })
  using _diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': (): Promise<readonly unknown[]> => new Promise(() => {}),
  })

  const result = await loadContent(createLoadState(), undefined)

  expect(result).toMatchObject({
    diffNotice: 'timeout',
    inlineChanges: [],
    maxComputationTime: 1,
  })
})

test('compute anyway reloads both sides and computes the diff without limits', async (): Promise<void> => {
  using _rendererWorkerRpc = RendererWorker.registerMockRpc(
    withPreferencesGetMany({
      'Preferences.get': async (): Promise<undefined> => undefined,
    }),
  )
  using fileSystemWorkerRpc = FileSystemWorker.registerMockRpc({
    'FileSystem.readFile': async (uri: string): Promise<string> => files[uri],
  })
  using diffWorkerRpc = DiffWorker.registerMockRpc({
    'Diff.diffInline': async (): Promise<readonly unknown[]> => changes,
  })
  const state = {
    ...createLoadState(),
    diffNotice: 'timeout' as const,
    maxComputationTime: 1,
    maxFileSize: 0.001,
    uriLeft: '/tmp/before.txt',
    uriRight: '/tmp/after.txt',
  }

  const result = await handleClickAction(state, ActionName.ComputeDiffAnyway)

  expect(fileSystemWorkerRpc.invocations).toStrictEqual([
    ['FileSystem.readFile', 'file:///tmp/before.txt'],
    ['FileSystem.readFile', 'file:///tmp/after.txt'],
  ])
  expect(diffWorkerRpc.invocations).toHaveLength(1)
  expect(result).toMatchObject({
    diffLimitsIgnored: true,
    diffNotice: '',
    inlineChanges: changes,
  })
})

test('getDiffEditorVirtualDom renders only the notice with a compute anyway button for a stopped diff', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    contentLeft: 'before',
    contentRight: 'after',
    diffNotice: 'tooLarge',
    maxFileSize: 0.001,
  })

  expect(result).toStrictEqual([
    {
      childCount: 1,
      className: `${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorHorizontal}`,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onWheel: DomEventListenerFunctions.HandleWheel,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 2,
      className: ClassNames.DiffComputationNotice,
      role: 'status',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.DiffComputationNoticeMessage,
      type: VirtualDomElements.Div,
    },
    text('Diff not computed: the file size exceeds the limit of 0.001 MB.'),
    {
      childCount: 1,
      className: ClassNames.DiffComputationNoticeButton,
      name: ActionName.ComputeDiffAnyway,
      onClick: DomEventListenerFunctions.HandleClickAction,
      type: VirtualDomElements.Button,
    },
    text('Compute Anyway'),
  ])
})

test('getDiffEditorVirtualDom renders the timeout notice in inline mode and the vertical layout', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    diffMode: 'inline',
    diffNotice: 'timeout',
    layout: 'vertical',
    maxComputationTime: 5000,
  })

  expect(result[0].className).toBe(`${ClassNames.Viewlet} ${ClassNames.DiffEditor} ${ClassNames.DiffEditorVertical}`)
  expect(result[3]).toStrictEqual(text('Diff computation stopped after 5000 ms.'))
  expect(result).toHaveLength(6)
})

test('getDiffEditorVirtualDom offers no compute anyway button when the provider refused a large file', (): void => {
  const result = getDiffEditorVirtualDom({
    ...createDefaultState(),
    diffNotice: 'providerTooLarge',
  })

  expect(result[1]).toMatchObject({ childCount: 1, className: ClassNames.DiffComputationNotice })
  expect(result[3]).toStrictEqual(text('Diff not computed: the file is too large to read.'))
  expect(result).toHaveLength(4)
})

test('setDiffMode and setHideUnchangedRegions do not lay out rows for a stopped diff', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'same\nbefore',
    contentRight: 'same\nafter',
    diffNotice: 'tooLarge' as const,
    totalLineCount: 2,
  }

  expect(setDiffMode(state, 'inline')).toStrictEqual({ ...state, diffMode: 'inline' })
  expect(setHideUnchangedRegions(state, true)).toStrictEqual({ ...state, hideUnchangedRegions: true })
})

test('getSearchMatches finds nothing in a stopped diff', (): void => {
  const state = {
    ...createDefaultState(),
    contentLeft: 'needle',
    contentRight: 'needle',
    diffNotice: 'timeout' as const,
    searchQuery: 'needle',
  }

  expect(getSearchMatches(state)).toStrictEqual([])
})
