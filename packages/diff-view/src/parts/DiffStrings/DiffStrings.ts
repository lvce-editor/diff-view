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

export const collapseUnchangedRegionsTitle = (): string => {
  return I18nString.i18nString(UiStrings.CollapseUnchangedRegionsTitle)
}

export const moreActions = (): string => {
  return I18nString.i18nString(UiStrings.MoreActions)
}

export const openAccessibleDiffViewer = (): string => {
  return I18nString.i18nString(UiStrings.OpenAccessibleDiffViewer)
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

export const binaryFilesDiffer = (): string => {
  return I18nString.i18nString(UiStrings.BinaryFilesDiffer)
}

export const diffEditorModifiedSide = (): string => {
  return I18nString.i18nString(UiStrings.DiffEditorModifiedSide)
}

export const diffEditorOriginalSide = (): string => {
  return I18nString.i18nString(UiStrings.DiffEditorOriginalSide)
}

export const cannotEditInReadOnlyEditor = (): string => {
  return I18nString.i18nString(UiStrings.CannotEditInReadOnlyEditor)
}

export const diffEditorActions = (): string => {
  return I18nString.i18nString(UiStrings.DiffEditorActions)
}

// Lines are 1-based; a count is 0 for the empty side of a pure insertion or deletion.
export const changeAnnouncement = (
  current: number,
  total: number,
  originalLine: number,
  originalCount: number,
  modifiedLine: number,
  modifiedCount: number,
): string => {
  return I18nString.i18nString(UiStrings.ChangeAnnouncement, {
    PH1: String(current),
    PH2: String(total),
    PH3: String(originalLine),
    PH4: String(originalCount),
    PH5: String(modifiedLine),
    PH6: String(modifiedCount),
  })
}

export const searchMatchCount = (current: number, total: number): string => {
  return I18nString.i18nString(UiStrings.SearchMatchCount, { PH1: String(current), PH2: String(total) })
}

export const accessibleDiffViewer = (): string => {
  return I18nString.i18nString(UiStrings.AccessibleDiffViewer)
}

export const accessibleDiffViewerNoChanges = (): string => {
  return I18nString.i18nString(UiStrings.AccessibleDiffViewerNoChanges)
}

export const close = (): string => {
  return I18nString.i18nString(UiStrings.Close)
}

// Screen readers skip empty text, so an empty line is read as "blank", like VS Code.
const getSpokenLine = (text: string): string => {
  return text.trim() ? text : I18nString.i18nString(UiStrings.AccessibleDiffViewerBlankLine)
}

// Lines are 1-based. Counts include the unchanged context lines of the hunk.
export const accessibleDiffViewerDifference = (
  current: number,
  total: number,
  originalLine: number,
  originalCount: number,
  modifiedLine: number,
  modifiedCount: number,
): string => {
  return I18nString.i18nString(UiStrings.AccessibleDiffViewerDifference, {
    PH1: String(current),
    PH2: String(total),
    PH3: String(originalLine),
    PH4: String(originalCount),
    PH5: String(modifiedLine),
    PH6: String(modifiedCount),
  })
}

export const accessibleDiffViewerDeletedLine = (text: string, originalLine: number): string => {
  return I18nString.i18nString(UiStrings.AccessibleDiffViewerDeletedLine, { PH1: getSpokenLine(text), PH2: String(originalLine) })
}

export const accessibleDiffViewerInsertedLine = (text: string, modifiedLine: number): string => {
  return I18nString.i18nString(UiStrings.AccessibleDiffViewerInsertedLine, { PH1: getSpokenLine(text), PH2: String(modifiedLine) })
}

export const accessibleDiffViewerUnchangedLine = (text: string, originalLine: number, modifiedLine: number): string => {
  return I18nString.i18nString(UiStrings.AccessibleDiffViewerUnchangedLine, {
    PH1: getSpokenLine(text),
    PH2: String(originalLine),
    PH3: String(modifiedLine),
  })
}

export const commandToggleInlineView = (): string => {
  return I18nString.i18nString(UiStrings.CommandToggleInlineView)
}

export const commandToggleCollapseUnchangedRegions = (): string => {
  return I18nString.i18nString(UiStrings.CommandToggleCollapseUnchangedRegions)
}

export const commandGoToNextChange = (): string => {
  return I18nString.i18nString(UiStrings.CommandGoToNextChange)
}

export const commandGoToPreviousChange = (): string => {
  return I18nString.i18nString(UiStrings.CommandGoToPreviousChange)
}

export const commandSwapSides = (): string => {
  return I18nString.i18nString(UiStrings.CommandSwapSides)
}

export const commandToggleWhitespaceDifferences = (): string => {
  return I18nString.i18nString(UiStrings.CommandToggleWhitespaceDifferences)
}

export const commandAccessibleDiffViewerNext = (): string => {
  return I18nString.i18nString(UiStrings.CommandAccessibleDiffViewerNext)
}

export const commandAccessibleDiffViewerPrevious = (): string => {
  return I18nString.i18nString(UiStrings.CommandAccessibleDiffViewerPrevious)
}
