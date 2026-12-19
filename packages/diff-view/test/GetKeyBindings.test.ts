import { expect, test } from '@jest/globals'
import { KeyCode, KeyModifier } from '@lvce-editor/virtual-dom-worker'
import * as DiffEditorWhenExpression from '../src/parts/DiffEditorWhenExpression/DiffEditorWhenExpression.ts'
import { getKeyBindings } from '../src/parts/GetKeyBindings/GetKeyBindings.ts'

test('getKeyBindings includes diff editor editing and search keybindings', (): void => {
  expect(getKeyBindings()).toEqual([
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
      command: 'DiffView.jumpToNextChange',
      key: KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
    },
    {
      command: 'DiffView.jumpToPreviousChange',
      key: KeyModifier.Shift | KeyCode.F7,
      when: DiffEditorWhenExpression.FocusDiffEditorText,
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
  ])
})
