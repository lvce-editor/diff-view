import { terminate } from '@lvce-editor/viewlet-registry'
import type { TextEdit } from '../EditCommand/EditCommand.ts'
import { acceptGoToLine } from '../AcceptGoToLine/AcceptGoToLine.ts'
import {
  accessibleDiffViewerFocusNextRow,
  accessibleDiffViewerFocusPreviousRow,
  accessibleDiffViewerNext,
  accessibleDiffViewerPrevious,
  closeAccessibleDiffViewer,
} from '../AccessibleDiffViewer/AccessibleDiffViewer.ts'
import { computeDiffAnyway } from '../ComputeDiffAnyway/ComputeDiffAnyway.ts'
import * as Create2 from '../Create2/Create2.ts'
import {
  cursorBottom,
  cursorBottomSelect,
  cursorPageDown,
  cursorPageDownSelect,
  cursorPageUp,
  cursorPageUpSelect,
  cursorTop,
  cursorTopSelect,
} from '../CursorPageNavigation/CursorPageNavigation.ts'
import { deleteLeft } from '../DeleteLeft/DeleteLeft.ts'
import { deleteRight } from '../DeleteRight/DeleteRight.ts'
import { diff2 } from '../Diff2/Diff2.ts'
import { getCommandIds, wrapAsyncCommand, wrapCommand } from '../DiffViewStates/DiffViewStates.ts'
import { runEditCommand } from '../EditCommand/EditCommand.ts'
import { findNextMatch } from '../FindNextMatch/FindNextMatch.ts'
import { findPreviousMatch } from '../FindPreviousMatch/FindPreviousMatch.ts'
import { getKeyBindings } from '../GetKeyBindings/GetKeyBindings.ts'
import { getMenuEntries2 } from '../GetMenuEntries2/GetMenuEntries2.ts'
import { getMenuEntriesForUid } from '../GetMenuEntriesForUid/GetMenuEntriesForUid.ts'
import { getMenuIds } from '../GetMenuIds/GetMenuIds.ts'
import { getQuickPickMenuEntries } from '../GetQuickPickMenuEntries/GetQuickPickMenuEntries.ts'
import { handleBeforeInput } from '../HandleBeforeInput/HandleBeforeInput.ts'
import { handleClickAction } from '../HandleClickAction/HandleClickAction.ts'
import { handleClickAt } from '../HandleClickAt/HandleClickAt.ts'
import { handleClickLeftSide } from '../HandleClickLeftSide/HandleClickLeftSide.ts'
import { handleClickRightSide } from '../HandleClickRightSide/HandleClickRightSide.ts'
import { handleContextMenu } from '../HandleContextMenu/HandleContextMenu.ts'
import { handleCopy } from '../HandleCopy/HandleCopy.ts'
import { handleCut } from '../HandleCut/HandleCut.ts'
import { handleGoToLineInput } from '../HandleGoToLineInput/HandleGoToLineInput.ts'
import { handleHorizontalScrollBarPointerDown } from '../HandleHorizontalScrollBarPointerDown/HandleHorizontalScrollBarPointerDown.ts'
import { handleHorizontalScrollBarPointerMove } from '../HandleHorizontalScrollBarPointerMove/HandleHorizontalScrollBarPointerMove.ts'
import { handleHorizontalScrollBarPointerUp } from '../HandleHorizontalScrollBarPointerUp/HandleHorizontalScrollBarPointerUp.ts'
import { handleHorizontalWheel } from '../HandleHorizontalWheel/HandleHorizontalWheel.ts'
import { handleInput } from '../HandleInput/HandleInput.ts'
import { handleMessagePort } from '../HandleMessagePort/HandleMessagePort.ts'
import { handlePaste } from '../HandlePaste/HandlePaste.ts'
import { handleResize } from '../HandleResize/HandleResize.ts'
import { handleSashDoubleClick } from '../HandleSashDoubleClick/HandleSashDoubleClick.ts'
import { handleSashPointerDown } from '../HandleSashPointerDown/HandleSashPointerDown.ts'
import { handleSashPointerMove } from '../HandleSashPointerMove/HandleSashPointerMove.ts'
import { handleSashPointerUp } from '../HandleSashPointerUp/HandleSashPointerUp.ts'
import { handleScrollBarPointerDown } from '../HandleScrollBarPointerDown/HandleScrollBarPointerDown.ts'
import { handleScrollBarPointerMove } from '../HandleScrollBarPointerMove/HandleScrollBarPointerMove.ts'
import { handleScrollBarPointerUp } from '../HandleScrollBarPointerUp/HandleScrollBarPointerUp.ts'
import { handleSearchInput } from '../HandleSearchInput/HandleSearchInput.ts'
import { handleSelectionPointerMove, handleSelectionPointerUp } from '../HandleSelectionPointer/HandleSelectionPointer.ts'
import { handleSettingsChanged } from '../HandleSettingsChanged/HandleSettingsChanged.ts'
import { handleSourceControlProgressChange } from '../HandleSourceControlProgressChange/HandleSourceControlProgressChange.ts'
import { handleWheel } from '../HandleWheel/HandleWheel.ts'
import { handleWorkspaceChange } from '../HandleWorkspaceChange/HandleWorkspaceChange.ts'
import { hideGoToLine } from '../HideGoToLine/HideGoToLine.ts'
import { hideSearch } from '../HideSearch/HideSearch.ts'
import * as Initialize from '../Initialize/Initialize.ts'
import { insertLineBreak } from '../InsertLineBreak/InsertLineBreak.ts'
import { jumpToNextChange } from '../JumpToNextChange/JumpToNextChange.ts'
import { jumpToPreviousChange } from '../JumpToPreviousChange/JumpToPreviousChange.ts'
import { loadContent } from '../LoadContent/LoadContent.ts'
import {
  moveCursorDown,
  moveCursorLeft,
  moveCursorRight,
  moveCursorToEndOfLine,
  moveCursorToStartOfLine,
  moveCursorUp,
} from '../MoveCursor/MoveCursor.ts'
import { addCursorAbove, addCursorBelow, removeSecondaryCursors } from '../MultiCursor/MultiCursor.ts'
import { withModifiedStatus } from '../NotifyModifiedStatus/NotifyModifiedStatus.ts'
import { openFile } from '../OpenFile/OpenFile.ts'
import { handleOriginalBeforeInput, handleOriginalBlur, handleOriginalInput } from '../ReadOnlyMessage/ReadOnlyMessage.ts'
import { render2 } from '../Render2/Render2.ts'
import { renderActions2 } from '../RenderActions/RenderActions.ts'
import { renderEventListeners } from '../RenderEventListeners/RenderEventListeners.ts'
import { revertBlock, revertSelectedRanges } from '../RevertBlock/RevertBlock.ts'
import { save } from '../Save/Save.ts'
import { saveState } from '../SaveState/SaveState.ts'
import { selectAll } from '../SelectAll/SelectAll.ts'
import { selectDiffMode } from '../SelectDiffMode/SelectDiffMode.ts'
import { selectWordLeft, selectWordRight } from '../SelectWord/SelectWord.ts'
import { setCursorPosition } from '../SetCursorPosition/SetCursorPosition.ts'
import { setFontFamily } from '../SetFontFamily/SetFontFamily.ts'
import { setLayout } from '../SetLayout/SetLayout.ts'
import { setSelection } from '../SetSelection/SetSelection.ts'
import { setWordWrap } from '../SetWordWrap/SetWordWrap.ts'
import { showGoToLine } from '../ShowGoToLine/ShowGoToLine.ts'
import { showSearch } from '../ShowSearch/ShowSearch.ts'
import { stageBlock, stageSelectedRanges } from '../StageBlock/StageBlock.ts'
import { swapSides } from '../SwapSides/SwapSides.ts'
import { toggleCollapseUnchangedRegions } from '../ToggleCollapseUnchangedRegions/ToggleCollapseUnchangedRegions.ts'
import { toggleDiffMode } from '../ToggleDiffMode/ToggleDiffMode.ts'
import { toggleWhitespace } from '../ToggleWhitespace/ToggleWhitespace.ts'
import { toggleWordWrap } from '../ToggleWordWrap/ToggleWordWrap.ts'
import { redo, undo } from '../Undo/Undo.ts'

// Text edits run against the latest state; see runEditCommand.
const wrapEditCommand = <Args extends readonly unknown[]>(edit: TextEdit<Args>): ReturnType<typeof wrapAsyncCommand> =>
  wrapAsyncCommand((context, ...args) => runEditCommand(context, edit, ...(args as unknown as Args)))

const handleDirectMessagePort = (port: MessagePort, setAsRendererProcess = true): Promise<void> =>
  handleMessagePort(port, commandMap, setAsRendererProcess)

export const commandMap = {
  'Diff.getCommandIds': getCommandIds,
  'DiffView.acceptGoToLine': wrapCommand(acceptGoToLine),
  'DiffView.accessibleDiffViewerFocusNextRow': wrapCommand(accessibleDiffViewerFocusNextRow),
  'DiffView.accessibleDiffViewerFocusPreviousRow': wrapCommand(accessibleDiffViewerFocusPreviousRow),
  'DiffView.accessibleDiffViewerNext': wrapCommand(accessibleDiffViewerNext),
  'DiffView.accessibleDiffViewerPrevious': wrapCommand(accessibleDiffViewerPrevious),
  'DiffView.addCursorAbove': wrapCommand(addCursorAbove),
  'DiffView.addCursorBelow': wrapCommand(addCursorBelow),
  'DiffView.closeAccessibleDiffViewer': wrapCommand(closeAccessibleDiffViewer),
  'DiffView.computeDiffAnyway': wrapCommand(computeDiffAnyway),
  'DiffView.create': Create2.create2,
  'DiffView.cursorBottom': wrapCommand(cursorBottom),
  'DiffView.cursorBottomSelect': wrapCommand(cursorBottomSelect),
  'DiffView.cursorPageDown': wrapCommand(cursorPageDown),
  'DiffView.cursorPageDownSelect': wrapCommand(cursorPageDownSelect),
  'DiffView.cursorPageUp': wrapCommand(cursorPageUp),
  'DiffView.cursorPageUpSelect': wrapCommand(cursorPageUpSelect),
  'DiffView.cursorTop': wrapCommand(cursorTop),
  'DiffView.cursorTopSelect': wrapCommand(cursorTopSelect),
  'DiffView.deleteLeft': wrapEditCommand(deleteLeft),
  'DiffView.deleteRight': wrapEditCommand(deleteRight),
  'DiffView.diff2': diff2,
  'DiffView.findNextMatch': wrapCommand(findNextMatch),
  'DiffView.findPreviousMatch': wrapCommand(findPreviousMatch),
  'DiffView.getCommandIds': getCommandIds,
  'DiffView.getKeyBindings': getKeyBindings,
  'DiffView.getMenuEntries': getMenuEntriesForUid,
  'DiffView.getMenuEntries2': getMenuEntries2,
  'DiffView.getMenuIds': getMenuIds,
  'DiffView.getQuickPickMenuEntries': getQuickPickMenuEntries,
  'DiffView.handleBeforeInput': wrapEditCommand(handleBeforeInput),
  // Click actions include revert block and swap sides, which change the modified side.
  'DiffView.handleClickAction': wrapCommand(withModifiedStatus(handleClickAction)),
  'DiffView.handleClickAt': wrapCommand(handleClickAt),
  'DiffView.handleClickLeftSide': wrapCommand(handleClickLeftSide),
  'DiffView.handleClickRightSide': wrapCommand(handleClickRightSide),
  'DiffView.handleContextMenu': wrapCommand(handleContextMenu),
  'DiffView.handleCopy': wrapCommand(handleCopy),
  'DiffView.handleCut': wrapCommand(handleCut),
  'DiffView.handleGoToLineInput': wrapCommand(handleGoToLineInput),
  'DiffView.handleHorizontalScrollBarPointerDown': wrapCommand(handleHorizontalScrollBarPointerDown),
  'DiffView.handleHorizontalScrollBarPointerMove': wrapCommand(handleHorizontalScrollBarPointerMove),
  'DiffView.handleHorizontalScrollBarPointerUp': wrapCommand(handleHorizontalScrollBarPointerUp),
  'DiffView.handleHorizontalWheel': wrapCommand(handleHorizontalWheel),
  'DiffView.handleInput': wrapEditCommand(handleInput),
  'DiffView.handleMessagePort': handleDirectMessagePort,
  'DiffView.handleOriginalBeforeInput': wrapCommand(handleOriginalBeforeInput),
  'DiffView.handleOriginalBlur': wrapCommand(handleOriginalBlur),
  'DiffView.handleOriginalInput': wrapCommand(handleOriginalInput),
  'DiffView.handlePaste': wrapCommand(handlePaste),
  'DiffView.handleResize': wrapCommand(handleResize),
  'DiffView.handleSashDoubleClick': wrapCommand(handleSashDoubleClick),
  'DiffView.handleSashPointerDown': wrapCommand(handleSashPointerDown),
  'DiffView.handleSashPointerMove': wrapCommand(handleSashPointerMove),
  'DiffView.handleSashPointerUp': wrapCommand(handleSashPointerUp),
  'DiffView.handleScrollBarPointerDown': wrapCommand(handleScrollBarPointerDown),
  'DiffView.handleScrollBarPointerMove': wrapCommand(handleScrollBarPointerMove),
  'DiffView.handleScrollBarPointerUp': wrapCommand(handleScrollBarPointerUp),
  'DiffView.handleSearchInput': wrapCommand(handleSearchInput),
  'DiffView.handleSelectionPointerMove': wrapCommand(handleSelectionPointerMove),
  'DiffView.handleSelectionPointerUp': wrapCommand(handleSelectionPointerUp),
  'DiffView.handleSettingsChanged': wrapCommand(handleSettingsChanged),
  'DiffView.handleSourceControlProgressChange': wrapCommand(withModifiedStatus(handleSourceControlProgressChange)),
  'DiffView.handleWheel': wrapCommand(handleWheel),
  'DiffView.handleWordDoubleClickLeft': wrapCommand(selectWordLeft),
  'DiffView.handleWordDoubleClickRight': wrapCommand(selectWordRight),
  'DiffView.handleWorkspaceChange': wrapCommand(withModifiedStatus(handleWorkspaceChange)),
  'DiffView.hideGoToLine': wrapCommand(hideGoToLine),
  'DiffView.hideSearch': wrapCommand(hideSearch),
  'DiffView.initialize': Initialize.initialize,
  'DiffView.insertLineBreak': wrapEditCommand(insertLineBreak),
  'DiffView.jumpToNextChange': wrapCommand(jumpToNextChange),
  'DiffView.jumpToPreviousChange': wrapCommand(jumpToPreviousChange),
  'DiffView.loadContent': wrapCommand(loadContent),
  'DiffView.moveCursorDown': wrapCommand(moveCursorDown),
  'DiffView.moveCursorLeft': wrapCommand(moveCursorLeft),
  'DiffView.moveCursorRight': wrapCommand(moveCursorRight),
  'DiffView.moveCursorToEndOfLine': wrapCommand(moveCursorToEndOfLine),
  'DiffView.moveCursorToStartOfLine': wrapCommand(moveCursorToStartOfLine),
  'DiffView.moveCursorUp': wrapCommand(moveCursorUp),
  'DiffView.openFile': wrapCommand(openFile),
  'DiffView.redo': wrapEditCommand(redo),
  'DiffView.removeSecondaryCursors': wrapCommand(removeSecondaryCursors),
  'DiffView.render2': render2,
  'DiffView.renderActions2': renderActions2,
  'DiffView.renderEventListeners': renderEventListeners,
  'DiffView.resize': wrapCommand(handleResize),
  'DiffView.revertBlock': wrapCommand(withModifiedStatus(revertBlock)),
  'DiffView.revertSelectedRanges': wrapCommand(withModifiedStatus(revertSelectedRanges)),
  'DiffView.save': wrapAsyncCommand(save),
  'DiffView.saveState': saveState,
  'DiffView.selectAll': wrapCommand(selectAll),
  'DiffView.setCursorPosition': wrapCommand(setCursorPosition),
  'DiffView.setDiffMode': wrapCommand(selectDiffMode),
  'DiffView.setFontFamily': wrapCommand(setFontFamily),
  'DiffView.setLayout': wrapCommand(setLayout),
  'DiffView.setSelection': wrapCommand(setSelection),
  'DiffView.setWordWrap': wrapCommand(setWordWrap),
  'DiffView.showGoToLine': wrapCommand(showGoToLine),
  'DiffView.showSearch': wrapCommand(showSearch),
  'DiffView.stageBlock': wrapCommand(stageBlock),
  'DiffView.stageSelectedRanges': wrapCommand(stageSelectedRanges),
  'DiffView.swapSides': wrapCommand(withModifiedStatus(swapSides)),
  'DiffView.terminate': terminate,
  'DiffView.toggleCollapseUnchangedRegions': wrapCommand(toggleCollapseUnchangedRegions),
  'DiffView.toggleDiffMode': wrapCommand(toggleDiffMode),
  'DiffView.toggleWhitespace': wrapCommand(toggleWhitespace),
  'DiffView.toggleWordWrap': wrapCommand(toggleWordWrap),
  'DiffView.undo': wrapEditCommand(undo),
  'Initialize.initialize': Initialize.initialize,
}
