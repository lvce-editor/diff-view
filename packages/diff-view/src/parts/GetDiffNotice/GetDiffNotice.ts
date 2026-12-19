import type { DiffNotice } from '../DiffNotice/DiffNotice.ts'
import { isTooLargeErrorMessage } from '../IsTooLargeErrorMessage/IsTooLargeErrorMessage.ts'

const bytesPerMegabyte = 1024 * 1024

const exceedsMaxFileSize = (content: string, maxFileSize: number): boolean => {
  return maxFileSize > 0 && content.length > maxFileSize * bytesPerMegabyte
}

// Returns why the diff must not be computed before computing it, or '' when it can be computed.
export const getDiffNotice = (
  contentLeft: string,
  contentRight: string,
  errorLeftMessage: string,
  errorRightMessage: string,
  maxFileSize: number,
  ignoreLimits: boolean,
): DiffNotice => {
  if (isTooLargeErrorMessage(errorLeftMessage) || isTooLargeErrorMessage(errorRightMessage)) {
    return 'providerTooLarge'
  }
  if (!ignoreLimits && (exceedsMaxFileSize(contentLeft, maxFileSize) || exceedsMaxFileSize(contentRight, maxFileSize))) {
    return 'tooLarge'
  }
  return ''
}
