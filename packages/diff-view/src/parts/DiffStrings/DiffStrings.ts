import * as I18nString from '../I18NString/I18NString.ts'
import * as UiStrings from '../UiStrings/UiStrings.ts'

export const copy = (): string => {
  return I18nString.i18nString(UiStrings.Copy)
}

export const acceptCurrentChangeAcceptIncomingChangeAcceptBoth = (): string => {
  return I18nString.i18nString(UiStrings.AcceptCurrentChangeAcceptIncomingChangeAcceptBoth)
}

export const cut = (): string => {
  return I18nString.i18nString(UiStrings.Cut)
}

export const collapseUnchangedRegions = (): string => {
  return I18nString.i18nString(UiStrings.CollapseUnchangedRegions)
}

export const hiddenLines = (count: number): string => {
  return I18nString.i18nString(UiStrings.HiddenLines, { PH1: String(count) })
}

export const showUnchangedRegions = (): string => {
  return I18nString.i18nString(UiStrings.ShowUnchangedRegions)
}

export const hideWhitespace = (): string => {
  return I18nString.i18nString(UiStrings.HideWhitespace)
}

export const incomingChange = (): string => {
  return I18nString.i18nString(UiStrings.IncomingChange)
}

export const inline = (): string => {
  return I18nString.i18nString(UiStrings.Inline)
}

export const openFile = (): string => {
  return I18nString.i18nString(UiStrings.OpenFile)
}

export const swapSides = (): string => {
  return I18nString.i18nString(UiStrings.SwapSides)
}

export const revertBlock = (): string => {
  return I18nString.i18nString(UiStrings.RevertBlock)
}

export const revertSelectedRanges = (): string => {
  return I18nString.i18nString(UiStrings.RevertSelectedRanges)
}

export const paste = (): string => {
  return I18nString.i18nString(UiStrings.Paste)
}

export const goToLine = (): string => {
  return I18nString.i18nString(UiStrings.GoToLine)
}

export const goToLineHint = (line: number, character: number, lineCount: number): string => {
  return I18nString.i18nString(UiStrings.GoToLineHint, { PH1: String(line), PH2: String(character), PH3: String(lineCount) })
}

export const goToLineTarget = (line: number): string => {
  return I18nString.i18nString(UiStrings.GoToLineTarget, { PH1: String(line) })
}

export const goToLineAndCharacterTarget = (line: number, character: number): string => {
  return I18nString.i18nString(UiStrings.GoToLineAndCharacterTarget, { PH1: String(line), PH2: String(character) })
}

export const search = (): string => {
  return I18nString.i18nString(UiStrings.Search)
}

export const stageBlock = (): string => {
  return I18nString.i18nString(UiStrings.StageBlock)
}

export const stageSelectedRanges = (): string => {
  return I18nString.i18nString(UiStrings.StageSelectedRanges)
}

export const showWhitespace = (): string => {
  return I18nString.i18nString(UiStrings.ShowWhitespace)
}

export const showLeadingTrailingWhitespaceDifferences = (): string => {
  return I18nString.i18nString(UiStrings.ShowLeadingTrailingWhitespaceDifferences)
}

export const sideBySide = (): string => {
  return I18nString.i18nString(UiStrings.SideBySide)
}

export const toggleInlineView = (): string => {
  return I18nString.i18nString(UiStrings.ToggleInlineView)
}

export const switchToDiff = (label: string): string => {
  return I18nString.i18nString(UiStrings.SwitchToDiff, { PH1: label })
}

// current is 1-based; it is 0 when there are no matches.
export const onlyLineEndingsDiffer = (lineEndingLeft: string, lineEndingRight: string): string => {
  return I18nString.i18nString(UiStrings.OnlyLineEndingsDiffer, { PH1: lineEndingLeft, PH2: lineEndingRight })
}

export const onlyByteOrderMarkDiffers = (): string => {
  return I18nString.i18nString(UiStrings.OnlyByteOrderMarkDiffers)
}

export const computeAnyway = (): string => {
  return I18nString.i18nString(UiStrings.ComputeAnyway)
}

export const diffTooLarge = (maxFileSize: number): string => {
  return I18nString.i18nString(UiStrings.DiffTooLarge, { PH1: String(maxFileSize) })
}

export const diffComputationStopped = (maxComputationTime: number): string => {
  return I18nString.i18nString(UiStrings.DiffComputationStopped, { PH1: String(maxComputationTime) })
}

export const diffProviderTooLarge = (): string => {
  return I18nString.i18nString(UiStrings.DiffProviderTooLarge)
}

export const searchMatchCount = (current: number, total: number): string => {
  return I18nString.i18nString(UiStrings.SearchMatchCount, { PH1: String(current), PH2: String(total) })
}
