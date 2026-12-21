import { hasByteOrderMark, stripByteOrderMark } from '../ByteOrderMark/ByteOrderMark.ts'
import * as DiffStrings from '../DiffStrings/DiffStrings.ts'

// Returns a notice only when exactly one side starts with a byte order mark and the raw texts are
// otherwise identical.
export const getByteOrderMarkNotice = (contentLeft: string, contentRight: string): string => {
  if (hasByteOrderMark(contentLeft) === hasByteOrderMark(contentRight) || stripByteOrderMark(contentLeft) !== stripByteOrderMark(contentRight)) {
    return ''
  }
  return DiffStrings.onlyByteOrderMarkDiffers()
}
