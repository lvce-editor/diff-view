// The kind of the latest edit on the modified side, used to group edits into undo stops
// the way VS Code does (see shouldPushUndoStop).
export const None = 0
export const Other = 1
export const DeletingLeft = 2
export const DeletingRight = 3
export const TypingOther = 4
export const TypingFirstSpace = 5
export const TypingConsecutiveSpace = 6
