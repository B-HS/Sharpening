export type EditorHistorySnapshot = {
    content: string
    cursorOffset: number
}

export type EditorHistoryStack = {
    entries: EditorHistorySnapshot[]
    index: number
}

export const EDITOR_HISTORY_MAX = 500
export const EDITOR_HISTORY_DEBOUNCE_MS = 100

/**
 * Creates an initial editor history stack seeded with the starting document content.
 */
export const createEditorHistoryStack = (initialContent: string): EditorHistoryStack => ({
    entries: [{ content: initialContent, cursorOffset: initialContent.length }],
    index: 0,
})

/**
 * Appends a new snapshot to the history stack while pruning redo branches and capping length.
 */
export const pushEditorHistory = (stack: EditorHistoryStack, snapshot: EditorHistorySnapshot): EditorHistoryStack => {
    const current = stack.entries[stack.index]
    if (current && current.content === snapshot.content) {
        return stack
    }

    const trimmed = stack.entries.slice(0, stack.index + 1)
    trimmed.push(snapshot)

    if (trimmed.length > EDITOR_HISTORY_MAX) {
        trimmed.shift()
    }

    return {
        entries: trimmed,
        index: trimmed.length - 1,
    }
}

/**
 * Steps backward by one snapshot in the history stack when available.
 */
export const stepEditorUndo = (stack: EditorHistoryStack): { stack: EditorHistoryStack; snapshot: EditorHistorySnapshot | null } => {
    if (stack.index <= 0) {
        return { stack, snapshot: null }
    }

    const nextIndex = stack.index - 1
    return {
        stack: {
            entries: stack.entries,
            index: nextIndex,
        },
        snapshot: stack.entries[nextIndex] ?? null,
    }
}

/**
 * Steps forward by one snapshot in the history stack when available.
 */
export const stepEditorRedo = (stack: EditorHistoryStack): { stack: EditorHistoryStack; snapshot: EditorHistorySnapshot | null } => {
    if (stack.index >= stack.entries.length - 1) {
        return { stack, snapshot: null }
    }

    const nextIndex = stack.index + 1
    return {
        stack: {
            entries: stack.entries,
            index: nextIndex,
        },
        snapshot: stack.entries[nextIndex] ?? null,
    }
}

/**
 * Locates the span of `nextContent` that differs from `previousContent` so an undo can restore the selection around the reverted edit.
 */
export const computeChangedRange = (previousContent: string, nextContent: string): { start: number; end: number } => {
    const sharedLength = Math.min(previousContent.length, nextContent.length)
    let prefixLength = 0

    while (prefixLength < sharedLength && previousContent[prefixLength] === nextContent[prefixLength]) {
        prefixLength += 1
    }

    const suffixLimit = sharedLength - prefixLength
    let suffixLength = 0

    while (
        suffixLength < suffixLimit &&
        previousContent[previousContent.length - 1 - suffixLength] === nextContent[nextContent.length - 1 - suffixLength]
    ) {
        suffixLength += 1
    }

    return { start: prefixLength, end: nextContent.length - suffixLength }
}
