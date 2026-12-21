import type { DiffViewState } from '../DiffViewState/DiffViewState.ts'
import { applyEditInput } from '../ApplyEditInput/ApplyEditInput.ts'

/**
A typed key inserts its text at the cursor, after the text typed before it.
The textarea's value is not used for that: when keys arrive faster than the
diff view renders, a render can set the textarea back to an older value
before the next key, and that key's value then lacks the keys typed in
between. Other input, such as composition, uses the textarea's value.
*/
export const handleInput = (state: DiffViewState, value: string, inputType = '', data: string | null = null): DiffViewState => {
  if (inputType === 'insertText' && typeof data === 'string') {
    const { inputValue } = state
    return applyEditInput(state, `${inputValue}${data}`)
  }
  return applyEditInput(state, value)
}
