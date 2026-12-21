import { expect, test } from '@jest/globals'
import { KeyCode, KeyModifier } from '@lvce-editor/virtual-dom-worker'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getKeyBindings } from '../src/parts/GetKeyBindings/GetKeyBindings.ts'

test('getKeyBindings includes diff editor editing and search keybindings', (): void => {
  expect(getKeyBindings()).toStrictEqual([
    {
      command: 'DiffView.insertLineBreak',
      key: KeyCode.Enter,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.deleteLeft',
      key: KeyCode.Backspace,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.deleteRight',
      key: KeyCode.Delete,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.moveCursorLeft',
      key: KeyCode.LeftArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.moveCursorRight',
      key: KeyCode.RightArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.moveCursorUp',
      key: KeyCode.UpArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.moveCursorDown',
      key: KeyCode.DownArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.addCursorBelow',
      key: KeyModifier.Shift | KeyModifier.Alt | KeyCode.DownArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.addCursorBelow',
      key: KeyModifier.CtrlCmd | KeyModifier.Alt | KeyCode.DownArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.addCursorAbove',
      key: KeyModifier.Shift | KeyModifier.Alt | KeyCode.UpArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.addCursorAbove',
      key: KeyModifier.CtrlCmd | KeyModifier.Alt | KeyCode.UpArrow,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.removeSecondaryCursors',
      key: KeyCode.Escape,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.moveCursorToStartOfLine',
      key: KeyCode.Home,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.moveCursorToEndOfLine',
      key: KeyCode.End,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorTop',
      key: KeyModifier.CtrlCmd | KeyCode.Home,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorBottom',
      key: KeyModifier.CtrlCmd | KeyCode.End,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorPageUp',
      key: KeyCode.PageUp,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorPageDown',
      key: KeyCode.PageDown,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorTopSelect',
      key: KeyModifier.CtrlCmd | KeyModifier.Shift | KeyCode.Home,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorBottomSelect',
      key: KeyModifier.CtrlCmd | KeyModifier.Shift | KeyCode.End,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorPageUpSelect',
      key: KeyModifier.Shift | KeyCode.PageUp,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.cursorPageDownSelect',
      key: KeyModifier.Shift | KeyCode.PageDown,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.undo',
      key: KeyModifier.CtrlCmd | KeyCode.KeyZ,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.redo',
      key: KeyModifier.CtrlCmd | KeyModifier.Shift | KeyCode.KeyZ,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.redo',
      key: KeyModifier.CtrlCmd | KeyCode.KeyY,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.showSearch',
      key: KeyModifier.CtrlCmd | KeyCode.KeyF,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.showSearch',
      key: KeyModifier.CtrlCmd | KeyCode.KeyF,
      when: DiffEditorWhenExpression.FocusDiffSearchInput,
    },
    {
      command: 'DiffView.findNextMatch',
      key: KeyCode.Enter,
      when: DiffEditorWhenExpression.FocusDiffSearchInput,
    },
    {
      command: 'DiffView.findPreviousMatch',
      key: KeyModifier.Shift | KeyCode.Enter,
      when: DiffEditorWhenExpression.FocusDiffSearchInput,
    },
    {
      command: 'DiffView.findNextMatch',
      key: KeyCode.F3,
      when: DiffEditorWhenExpression.FocusDiffSearchInput,
    },
    {
      command: 'DiffView.findPreviousMatch',
      key: KeyModifier.Shift | KeyCode.F3,
      when: DiffEditorWhenExpression.FocusDiffSearchInput,
    },
    {
      command: 'DiffView.findNextMatch',
      key: KeyCode.F3,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.findPreviousMatch',
      key: KeyModifier.Shift | KeyCode.F3,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.jumpToNextChange',
      key: KeyModifier.Alt | KeyCode.F5,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.jumpToPreviousChange',
      key: KeyModifier.Shift | KeyModifier.Alt | KeyCode.F5,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.accessibleDiffViewerNext',
      key: KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.accessibleDiffViewerPrevious',
      key: KeyModifier.Shift | KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.accessibleDiffViewerNext',
      key: KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    },
    {
      command: 'DiffView.accessibleDiffViewerPrevious',
      key: KeyModifier.Shift | KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    },
    {
      command: 'DiffView.accessibleDiffViewerFocusNextRow',
      key: KeyCode.DownArrow,
      when: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    },
    {
      command: 'DiffView.accessibleDiffViewerFocusPreviousRow',
      key: KeyCode.UpArrow,
      when: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    },
    {
      command: 'DiffView.closeAccessibleDiffViewer',
      key: KeyCode.Escape,
      when: DiffEditorWhenExpression.FocusDiffAccessibleViewer,
    },
    {
      command: 'DiffView.save',
      key: KeyModifier.CtrlCmd | KeyCode.KeyS,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.save',
      key: KeyModifier.CtrlCmd | KeyCode.KeyS,
      when: DiffEditorWhenExpression.FocusDiffSearchInput,
    },
    {
      command: 'DiffView.hideSearch',
      key: KeyCode.Escape,
      when: DiffEditorWhenExpression.FocusDiffSearchInput,
    },
    {
      command: 'DiffView.showGoToLine',
      key: KeyModifier.CtrlCmd | KeyCode.KeyG,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.acceptGoToLine',
      key: KeyCode.Enter,
      when: DiffEditorWhenExpression.FocusDiffGoToLineInput,
    },
    {
      command: 'DiffView.hideGoToLine',
      key: KeyCode.Escape,
      when: DiffEditorWhenExpression.FocusDiffGoToLineInput,
    },
    {
      command: 'DiffView.toggleWordWrap',
      key: KeyModifier.Alt | KeyCode.KeyZ,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.selectAll',
      key: KeyModifier.CtrlCmd | KeyCode.KeyA,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.handleCopy',
      key: KeyModifier.CtrlCmd | KeyCode.KeyC,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.selectAll',
      key: KeyModifier.CtrlCmd | KeyCode.KeyA,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.handleCopy',
      key: KeyModifier.CtrlCmd | KeyCode.KeyC,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.showSearch',
      key: KeyModifier.CtrlCmd | KeyCode.KeyF,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.findNextMatch',
      key: KeyCode.F3,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.findPreviousMatch',
      key: KeyModifier.Shift | KeyCode.F3,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.jumpToNextChange',
      key: KeyModifier.Alt | KeyCode.F5,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.jumpToPreviousChange',
      key: KeyModifier.Shift | KeyModifier.Alt | KeyCode.F5,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.accessibleDiffViewerNext',
      key: KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.accessibleDiffViewerPrevious',
      key: KeyModifier.Shift | KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.save',
      key: KeyModifier.CtrlCmd | KeyCode.KeyS,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.showGoToLine',
      key: KeyModifier.CtrlCmd | KeyCode.KeyG,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
    {
      command: 'DiffView.toggleWordWrap',
      key: KeyModifier.Alt | KeyCode.KeyZ,
      when: DiffEditorWhenExpression.FocusDiffEditorOriginal,
    },
  ])
})
