// Why no diff is shown. '' means the diff was computed (or is not a text diff).
// tooLarge: a side exceeds diffEditor.maxFileSize.
// timeout: computing the diff took longer than diffEditor.maxComputationTime.
// providerTooLarge: the file system provider refused to return a side because it is too large.
// binary: a text side contains binary content (a NUL character near its start), so no text diff is shown.
export type DiffNotice = '' | 'tooLarge' | 'timeout' | 'providerTooLarge' | 'binary'
