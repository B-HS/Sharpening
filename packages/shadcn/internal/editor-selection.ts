export type EditorActiveStyles = {
    isBold: boolean
    isItalic: boolean
    isUnderline: boolean
    isStrikethrough: boolean
    isInlineCode: boolean
    isCodeBlock: boolean
}

export const EMPTY_EDITOR_STYLES: EditorActiveStyles = {
    isBold: false,
    isItalic: false,
    isUnderline: false,
    isStrikethrough: false,
    isInlineCode: false,
    isCodeBlock: false,
}

/**
 * Computes the plain-text selection start and end offsets inside a contentEditable root.
 */
export const getEditableSelectionOffsets = (root: HTMLElement): { start: number; end: number } | null => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) {
        return null
    }

    const range = selection.getRangeAt(0)
    if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) {
        return null
    }

    const startRange = document.createRange()
    startRange.selectNodeContents(root)
    startRange.setEnd(range.startContainer, range.startOffset)

    const endRange = document.createRange()
    endRange.selectNodeContents(root)
    endRange.setEnd(range.endContainer, range.endOffset)

    return {
        start: startRange.toString().length,
        end: endRange.toString().length,
    }
}

/**
 * Restores the collapsed or ranged text caret at the given character offsets in a contentEditable element.
 */
export const setEditableSelectionOffsets = (root: HTMLElement, startOffset: number, endOffset = startOffset): void => {
    const selection = window.getSelection()
    if (!selection) {
        return
    }

    const textNode = root.firstChild
    const range = document.createRange()

    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
        range.selectNodeContents(root)
        range.collapse(false)
        selection.removeAllRanges()
        selection.addRange(range)
        return
    }

    const maxLen = textNode.textContent?.length ?? 0
    const clampedStart = Math.max(0, Math.min(maxLen, startOffset))
    const clampedEnd = Math.max(clampedStart, Math.min(maxLen, endOffset))

    range.setStart(textNode, clampedStart)
    range.setEnd(textNode, clampedEnd)
    selection.removeAllRanges()
    selection.addRange(range)
}

const isInsidePairedMarker = (text: string, offset: number, prefix: string, suffix: string): boolean => {
    const before = text.slice(0, offset)
    const after = text.slice(offset)
    const openIndex = before.lastIndexOf(prefix)

    if (openIndex === -1) {
        return false
    }

    const closeBeforeCursor = before.indexOf(suffix, openIndex + prefix.length)
    if (closeBeforeCursor !== -1) {
        return false
    }

    return after.includes(suffix)
}

/**
 * Detects which inline and block Markdown styles wrap the current cursor position.
 */
export const detectMarkdownStylesAtOffset = (text: string, offset: number): EditorActiveStyles => {
    const clamped = Math.max(0, Math.min(text.length, offset))
    const before = text.slice(0, clamped)
    const fenceCount = (before.match(/```/g) ?? []).length
    const isCodeBlock = fenceCount % 2 === 1

    const isBold = isInsidePairedMarker(text, clamped, '**', '**')
    const isStrikethrough = isInsidePairedMarker(text, clamped, '~~', '~~')
    const isUnderline = isInsidePairedMarker(text, clamped, '<u>', '</u>')
    const isInlineCode = !isCodeBlock && isInsidePairedMarker(text, clamped, '`', '`')
    const isItalic = !isBold && isInsidePairedMarker(text, clamped, '*', '*')

    return {
        isBold,
        isItalic,
        isUnderline,
        isStrikethrough,
        isInlineCode,
        isCodeBlock,
    }
}

/**
 * Toggles prefix/suffix Markdown markers around a text range and returns updated content and selection offsets.
 */
export const toggleWrapMarkdownRange = (
    text: string,
    start: number,
    end: number,
    prefix: string,
    suffix = prefix,
): { nextContent: string; nextStart: number; nextEnd: number } => {
    const selected = text.slice(start, end)
    const hasOuterWrap =
        start >= prefix.length && text.slice(start - prefix.length, start) === prefix && text.slice(end, end + suffix.length) === suffix

    if (hasOuterWrap) {
        const nextContent = `${text.slice(0, start - prefix.length)}${selected}${text.slice(end + suffix.length)}`
        return {
            nextContent,
            nextStart: start - prefix.length,
            nextEnd: end - prefix.length,
        }
    }

    const hasInnerWrap = selected.startsWith(prefix) && selected.endsWith(suffix) && selected.length >= prefix.length + suffix.length

    if (hasInnerWrap) {
        const unwrapped = selected.slice(prefix.length, selected.length - suffix.length)
        const nextContent = `${text.slice(0, start)}${unwrapped}${text.slice(end)}`
        return {
            nextContent,
            nextStart: start,
            nextEnd: start + unwrapped.length,
        }
    }

    const wrapped = `${prefix}${selected}${suffix}`
    const nextContent = `${text.slice(0, start)}${wrapped}${text.slice(end)}`
    return {
        nextContent,
        nextStart: start + prefix.length,
        nextEnd: start + prefix.length + selected.length,
    }
}
