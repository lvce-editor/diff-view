import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as InputName from '../InputName/InputName.ts'

const diffEditorInputWrapperNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.DiffEditorInputWrapper,
  type: VirtualDomElements.Div,
}

// The hidden text area that receives typing for the modified side, in side-by-side and inline mode.
export const getInputWrapperDom = (inputValue: string, caretPosition = inputValue.length): readonly VirtualDomNode[] => [
  diffEditorInputWrapperNode,
  {
    ariaLabel: DiffStrings.diffEditorModifiedSide(),
    childCount: 0,
    className: ClassNames.DiffEditorInput,
    name: InputName.DiffEditorInput,
    onInput: DomEventListenerFunctions.HandleInput,
    selectionEnd: caretPosition,
    selectionStart: caretPosition,
    type: VirtualDomElements.TextArea,
    value: inputValue,
  },
]
