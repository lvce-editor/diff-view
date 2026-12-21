import type { DiffNotice } from '../DiffNotice/DiffNotice.ts'
import type { HorizontalScrollPane } from '../HorizontalScrollPane/HorizontalScrollPane.ts'
import type { InlineDiffChange } from '../InlineDiffChange/InlineDiffChange.ts'
import type { CursorPosition } from '../MultiCursor/MultiCursor.ts'
import type { TokenizedLine } from '../TokenizedLine/TokenizedLine.ts'
import type { UndoHistory } from '../UndoHistory/UndoHistory.ts'
import type { VisibleLine } from '../VisibleLine/VisibleLine.ts'

export type RenderMode = 'text' | 'image'
export type Layout = 'vertical' | 'horizontal'
export type DiffMode = 'inline' | 'side-by-side'
// The side whose text a pointer drag currently selects, or '' when no drag is in progress.
type SelectionDragSide = '' | 'left' | 'right'

interface EditorState {
  readonly cursorColumnIndex: number
  readonly cursorRowIndex: number
}

export interface DiffViewState {
  // Index in getHunks of the hunk the accessible diff viewer (F7) lists.
  readonly accessibleDiffViewerHunkIndex: number
  // Focused row of the accessible diff viewer; row 0 is the hunk header.
  readonly accessibleDiffViewerRowIndex: number
  readonly accessibleDiffViewerVisible: boolean
  readonly allowedLinkSchemes: readonly string[]
  // Text of the visually hidden live region, describing the change that change navigation moved to.
  readonly ariaAnnouncement: string
  readonly assetDir: string
  // Whether the original side's file starts with a UTF-8 byte order mark, kept so swapping sides preserves it.
  readonly byteOrderMarkLeft: boolean
  // Whether the modified side's file starts with a byte order mark; saving writes it back.
  readonly byteOrderMarkRight: boolean
  readonly charWidth: number
  readonly contentLeft: string
  readonly contentRight: string
  // Horizontal scroll offsets in pixels. Inline mode uses deltaXRight.
  readonly deltaXLeft: number
  readonly deltaXRight: number
  readonly deltaY: number
  // True after "Compute Anyway": the size and time limits no longer apply to this diff.
  readonly diffLimitsIgnored: boolean
  readonly diffMode: DiffMode
  // True once the user picks a mode; responsive resizing then keeps that mode.
  readonly diffModeExplicit: boolean
  // Shown instead of the diff when it was not computed; see DiffNotice.
  readonly diffNotice: DiffNotice
  // Incremented by every text edit; diff results computed for an older version are dropped.
  readonly editVersion: number
  readonly errorLeftCodeFrame: string
  readonly errorLeftMessage: string
  readonly errorLeftStack: string
  readonly errorRightCodeFrame: string
  readonly errorRightMessage: string
  readonly errorRightStack: string
  readonly finalDeltaY: number
  readonly focus: number
  readonly focusVersion: number
  readonly fontFamily: string
  readonly fontSize: number
  readonly gitRoot: string
  /**
  InputSource.User when goToLineValue came from the go to line input element, which then already shows it.
  */
  readonly goToLineInputSource: number
  // Text typed into the go to line widget (Ctrl+G).
  readonly goToLineValue: string
  readonly goToLineVisible: boolean
  readonly gutterWidthVariable: number
  readonly handleOffset: number
  readonly headerHeight: number
  readonly height: number
  readonly hideUnchangedRegions: boolean
  readonly horizontalScrollBarDragOffsetX: number
  // The pane whose horizontal scroll bar is being dragged, or '' when not dragging.
  readonly horizontalScrollBarDragPane: HorizontalScrollPane | ''
  readonly id: number
  readonly imageSrcLeft: string
  readonly imageSrcRight: string
  readonly initial: boolean
  readonly inlineChanges: readonly InlineDiffChange[]
  readonly inputSource: number
  readonly inputValue: string
  readonly isResizing: boolean
  readonly isScrollBarDragging: boolean
  readonly isVisible: boolean
  readonly itemHeight: number
  readonly knownImageExtensions: readonly string[]
  readonly languageIdLeft: string
  readonly languageIdRight: string
  readonly layout: Layout
  readonly leftEditor: EditorState
  readonly leftWidth: number
  readonly letterSpacing: number
  // The original side's dominant line break, kept so swapping sides preserves it.
  readonly lineEndingLeft: string
  // Shown over the diff when both sides differ only in line endings or the byte order mark; empty otherwise.
  readonly lineEndingNotice: string
  // Line break written when the modified side is saved; the loaded file's dominant line ending.
  readonly lineEndingRight: string
  readonly lineNumbers: boolean
  // diffEditor.maxComputationTime in milliseconds; 0 disables the limit.
  readonly maxComputationTime: number
  // diffEditor.maxFileSize in MB; 0 disables the limit.
  readonly maxFileSize: number
  readonly maxInputLines: number
  readonly maxLineY: number
  readonly minimumSliderSize: number
  readonly minLineY: number
  // True while the modified side differs from savedContentRight; mirrored to the tab's dirty marker.
  readonly modified: boolean
  readonly platform: number
  readonly providerId: string
  // Where typing in the read-only original side showed "Cannot edit in read-only editor"; see IsReadOnlyMessageVisible.
  readonly readOnlyMessage: CursorPosition | undefined
  // diffEditor.renderIndicators: false hides the +/- indicators in side-by-side and inline mode.
  readonly renderIndicators: boolean
  readonly renderModeLeft: RenderMode
  readonly renderModeRight: RenderMode
  readonly resizeOffsetX: number
  readonly resizeOffsetY: number
  readonly rightEditor: EditorState
  readonly rightWidth: number
  readonly root: string
  // Modified side as last loaded or saved, with normalized line endings.
  readonly savedContentRight: string
  readonly scrollBarActive: boolean
  readonly scrollBarBackgroundImage: string
  readonly scrollBarDragOffsetY: number
  readonly scrollBarHeight: number
  /**
  InputSource.User when searchQuery came from the search input element, which then already shows it.
  */
  readonly searchInputSource: number
  readonly searchMatchIndex: number
  readonly searchQuery: string
  readonly searchVisible: boolean
  // Further cursors on the modified side, besides rightEditor (Shift+Alt+Down, Alt+Click). Sorted, without the primary cursor.
  readonly secondaryCursorsRight: readonly CursorPosition[]
  // Where the selection of the original side started; it ends at leftEditor. See getSelectionLeft.
  readonly selectionAnchorLeft: CursorPosition | undefined
  // Where the selection of the modified side started (Shift+PageDown, Ctrl+Shift+End); it ends at the primary cursor. See getSelectionRight.
  readonly selectionAnchorRight: CursorPosition | undefined
  readonly selectionDragSide: SelectionDragSide
  readonly showWhitespace: boolean
  readonly splitButtonEnabled: boolean
  readonly tokenizedLinesLeft: readonly TokenizedLine[]
  readonly tokenizedLinesRight: readonly TokenizedLine[]
  readonly totalLineCount: number
  readonly totalLineCountLeft: number
  readonly totalLineCountRight: number
  // Undo and redo stacks for edits on the modified side.
  readonly undoHistory: UndoHistory
  readonly uri: string
  readonly uriLeft: string
  readonly uriRight: string
  readonly viewMode: number
  readonly visibleLinesLeft: readonly VisibleLine[]
  readonly visibleLinesRight: readonly VisibleLine[]
  readonly width: number
  readonly wordWrap: boolean
  readonly workspacePath: string
  readonly x: number
  readonly y: number
}
