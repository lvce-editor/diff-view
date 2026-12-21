import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { expect, test } from '@jest/globals'
import { AriaRoles, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ActionName from '../src/parts/ActionName/ActionName.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getDiffEditorActionsDom } from '../src/parts/GetDiffEditorActionsDom/GetDiffEditorActionsDom.ts'

const getButton = (dom: readonly VirtualDomNode[], className: string): VirtualDomNode => {
  const button = dom.find((node) => node.type === VirtualDomElements.Button && (node.className ?? '').split(' ').includes(className))
  if (!button) {
    throw new Error(`button ${className} not found`)
  }
  return button
}

test('getDiffEditorActionsDom renders icon buttons with tooltips in a toolbar', () => {
  const dom = getDiffEditorActionsDom('side-by-side', false, false)

  expect(dom[0]).toStrictEqual({
    ariaLabel: 'Diff editor actions',
    childCount: 6,
    className: `${ClassNames.Actions} ${ClassNames.DiffEditorActions}`,
    role: AriaRoles.ToolBar,
    type: VirtualDomElements.Div,
  })
  expect(dom).toHaveLength(13)
  expect(dom.slice(1, 3)).toStrictEqual([
    {
      ariaLabel: 'Open File',
      childCount: 1,
      className: `${ClassNames.IconButton} ${ClassNames.DiffEditorOpenFile}`,
      name: ActionName.OpenFile,
      onClick: DomEventListenerFunctions.HandleClickAction,
      title: 'Open File',
      type: VirtualDomElements.Button,
    },
    {
      childCount: 0,
      className: `${ClassNames.MaskIcon} ${ClassNames.MaskIconGoToFile}`,
      type: VirtualDomElements.Div,
    },
  ])
  const buttons = dom.filter((node) => node.type === VirtualDomElements.Button)
  expect(buttons.map((node) => node.name)).toStrictEqual([
    ActionName.OpenFile,
    ActionName.SwapSides,
    ActionName.ToggleCollapseUnchangedRegions,
    ActionName.ToggleWhitespace,
    ActionName.ToggleDiffMode,
    ActionName.MoreActions,
  ])
  for (const button of buttons) {
    expect(button.title).toBeTruthy()
    expect(button.ariaLabel).toBe(button.title)
    expect(button.childCount).toBe(1)
  }
  // No text labels, only icons.
  expect(dom.some((node) => node.type === VirtualDomElements.Text)).toBe(false)
})

test('getDiffEditorActionsDom mode toggle switches to inline from side by side', () => {
  const button = getButton(getDiffEditorActionsDom('side-by-side', false), ClassNames.DiffEditorModeToggle)

  expect(button.title).toBe('Switch to Inline diff')
  expect(button.ariaLabel).toBe('Switch to Inline diff')
})

test('getDiffEditorActionsDom mode toggle switches to side by side from inline', () => {
  const dom = getDiffEditorActionsDom('inline', false)
  const button = getButton(dom, ClassNames.DiffEditorModeToggle)

  expect(button.title).toBe('Switch to Side by side diff')
  expect(dom[dom.indexOf(button) + 1].className).toBe(`${ClassNames.MaskIcon} ${ClassNames.MaskIconSplitHorizontal}`)
})

test('getDiffEditorActionsDom marks the whitespace toggle pressed when whitespace is shown', () => {
  const off = getButton(getDiffEditorActionsDom('side-by-side', false), ClassNames.DiffEditorWhitespaceToggle)
  const on = getButton(getDiffEditorActionsDom('side-by-side', true), ClassNames.DiffEditorWhitespaceToggle)

  expect(off).toMatchObject({ 'aria-pressed': 'false', title: 'Show whitespace' })
  expect(off.className).not.toContain(ClassNames.DiffEditorWhitespaceToggleActive)
  expect(on).toMatchObject({ 'aria-pressed': 'true', title: 'Hide whitespace' })
  expect(on.className).toContain(ClassNames.DiffEditorWhitespaceToggleActive)
})

test('getDiffEditorActionsDom marks the collapse toggle pressed when unchanged regions are hidden', () => {
  const on = getButton(getDiffEditorActionsDom('side-by-side', false, true), ClassNames.DiffEditorCollapseUnchangedToggle)

  expect(on).toMatchObject({ 'aria-pressed': 'true', title: 'Show unchanged regions' })
  expect(on.className).toContain(ClassNames.DiffEditorCollapseUnchangedToggleActive)
})

test('getDiffEditorActionsDom ends with a More Actions button that opens a menu', () => {
  const dom = getDiffEditorActionsDom('side-by-side', false)
  const button = getButton(dom, ClassNames.DiffEditorMoreActions)

  expect(button).toMatchObject({
    'aria-haspopup': 'menu',
    ariaLabel: 'More Actions...',
    name: ActionName.MoreActions,
    onClick: DomEventListenerFunctions.HandleClickAction,
    title: 'More Actions...',
  })
  expect(dom.at(-2)).toBe(button)
  expect(dom.at(-1)?.className).toBe(`${ClassNames.MaskIcon} ${ClassNames.DiffEditorIconMoreActions}`)
})
