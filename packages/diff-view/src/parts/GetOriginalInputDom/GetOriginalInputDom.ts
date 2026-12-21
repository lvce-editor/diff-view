import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as InputName from '../InputName/InputName.ts'

const wrapperNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorInputWrapper,
  type: VirtualDomElements.Div,
}

/**
The hidden text area that has focus while the original side is focused, like the read-only text area of
VS Code. Shortcuts such as Ctrl+A and Ctrl+C still run as keybindings. Typing, pasting and deleting
reach it as input events, which are prevented and show "Cannot edit in read-only editor".
*/
export const getOriginalInputDom = (): readonly VirtualDomNode[] => [
  wrapperNode,
  {
    'aria-readonly': 'true',
    ariaLabel: DiffStrings.diffEditorOriginalSide(),
    childCount: 0,
    className: ClassNames.DiffEditorOriginalInput,
    name: InputName.DiffEditorOriginalInput,
    onBeforeInput: DomEventListenerFunctions.HandleOriginalBeforeInput,
    onBlur: DomEventListenerFunctions.HandleOriginalBlur,
    onInput: DomEventListenerFunctions.HandleOriginalInput,
    type: VirtualDomElements.TextArea,
    value: '',
  },
]
