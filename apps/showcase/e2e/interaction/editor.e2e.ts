import { expect, test, type Locator, type Page } from '@playwright/test'
import { ROUTE_PATH, VIEWPORT } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const EDITOR_TAB_NAME = '실시간 Markdown Editor'
const EDITOR_TEXTBOX_NAME = '마크다운 편집기'
const UNDO_BUTTON_NAME = '실행 취소'
const REDO_BUTTON_NAME = '다시 실행'
const INSERTED_TEXT = 'E2E'
const BOLD_MARKER = '**'
const UNDO_SHORTCUT = 'ControlOrMeta+z'
const REDO_SHORTCUT = 'ControlOrMeta+Shift+z'
const REDO_ALTERNATE_SHORTCUT = 'ControlOrMeta+y'
const BOLD_SHORTCUT = 'ControlOrMeta+b'
const MID_DOCUMENT_LINE_INDEX = 2

type SelectionOffsets = { start: number; end: number }

const openEditor = async (page: Page) => {
    await gotoStable(page, ROUTE_PATH.TECH_BLOG)
    await page.getByRole('tab', { name: EDITOR_TAB_NAME }).click()
    const textbox = page.getByRole('textbox', { name: EDITOR_TEXTBOX_NAME })
    await expect(textbox).toBeVisible()
    await expect.poll(async () => (await textbox.textContent())?.length ?? 0).toBeGreaterThan(0)

    return {
        textbox,
        undoButton: page.getByRole('button', { name: UNDO_BUTTON_NAME, exact: true }),
        redoButton: page.getByRole('button', { name: REDO_BUTTON_NAME, exact: true }),
        initialContent: (await textbox.textContent()) ?? '',
    }
}

const selectEditorRange = (textbox: Locator, selection: SelectionOffsets) =>
    textbox.evaluate((root, { start, end }) => {
        const textNode = root.firstChild
        const range = document.createRange()

        if (!textNode) {
            throw new Error('편집기 텍스트 노드가 없습니다.')
        }

        range.setStart(textNode, start)
        range.setEnd(textNode, end)
        root.focus()
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
    }, selection)

const readEditorSelection = (textbox: Locator) =>
    textbox.evaluate((root) => {
        const selection = window.getSelection()
        const isFocused = document.activeElement === root

        if (!selection || selection.rangeCount === 0) {
            return { isFocused, start: -1, end: -1 }
        }

        const range = selection.getRangeAt(0)
        const startRange = document.createRange()
        startRange.selectNodeContents(root)
        startRange.setEnd(range.startContainer, range.startOffset)
        const endRange = document.createRange()
        endRange.selectNodeContents(root)
        endRange.setEnd(range.endContainer, range.endOffset)

        return { isFocused, start: startRange.toString().length, end: endRange.toString().length }
    })

const expectEditorState = async (textbox: Locator, content: string, selection: SelectionOffsets) => {
    await expect.poll(() => textbox.textContent()).toBe(content)
    await expect.poll(() => readEditorSelection(textbox)).toEqual({ isFocused: true, ...selection })
}

test.describe('Editor Undo/Redo 인터랙션', () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('처음에는 실행 취소와 다시 실행 버튼이 모두 비활성이다', async ({ page }) => {
        const { undoButton, redoButton } = await openEditor(page)

        await expect(undoButton).toBeDisabled()
        await expect(redoButton).toBeDisabled()
    })

    test('단축키로 입력을 되돌리고 다시 적용하며 내용과 커서, 버튼 상태가 히스토리 경계에 맞게 바뀐다', async ({ page }) => {
        const { textbox, undoButton, redoButton, initialContent } = await openEditor(page)
        const editedContent = `${initialContent}${INSERTED_TEXT}`

        await selectEditorRange(textbox, { start: initialContent.length, end: initialContent.length })
        await page.keyboard.insertText(INSERTED_TEXT)
        await expectEditorState(textbox, editedContent, { start: editedContent.length, end: editedContent.length })
        await expect(undoButton).toBeEnabled()
        await expect(redoButton).toBeDisabled()

        await page.keyboard.press(UNDO_SHORTCUT)
        await expectEditorState(textbox, initialContent, { start: initialContent.length, end: initialContent.length })
        await expect(undoButton).toBeDisabled()
        await expect(redoButton).toBeEnabled()

        await page.keyboard.press(UNDO_SHORTCUT)
        await expectEditorState(textbox, initialContent, { start: initialContent.length, end: initialContent.length })

        await page.keyboard.press(REDO_SHORTCUT)
        await expectEditorState(textbox, editedContent, { start: editedContent.length, end: editedContent.length })
        await expect(undoButton).toBeEnabled()
        await expect(redoButton).toBeDisabled()

        await page.keyboard.press(UNDO_SHORTCUT)
        await expectEditorState(textbox, initialContent, { start: initialContent.length, end: initialContent.length })
        await page.keyboard.press(REDO_ALTERNATE_SHORTCUT)
        await expectEditorState(textbox, editedContent, { start: editedContent.length, end: editedContent.length })
        await expect(redoButton).toBeDisabled()
    })

    test('툴바 버튼으로 입력을 되돌리고 다시 적용하며 편집기 포커스와 커서를 유지한다', async ({ page }) => {
        const { textbox, undoButton, redoButton, initialContent } = await openEditor(page)
        const editedContent = `${initialContent}${INSERTED_TEXT}`

        await selectEditorRange(textbox, { start: initialContent.length, end: initialContent.length })
        await page.keyboard.insertText(INSERTED_TEXT)
        await expect(undoButton).toBeEnabled()

        await undoButton.click()
        await expectEditorState(textbox, initialContent, { start: initialContent.length, end: initialContent.length })
        await expect(undoButton).toBeDisabled()
        await expect(redoButton).toBeEnabled()

        await redoButton.click()
        await expectEditorState(textbox, editedContent, { start: editedContent.length, end: editedContent.length })
        await expect(undoButton).toBeEnabled()
        await expect(redoButton).toBeDisabled()
    })

    test('문서 중간 입력을 되돌리면 커서가 입력한 위치로 돌아오고 다시 실행하면 입력 직후 위치로 간다', async ({ page }) => {
        const { textbox, initialContent } = await openEditor(page)
        const insertOffset = initialContent.split('\n').slice(0, MID_DOCUMENT_LINE_INDEX).join('\n').length
        const editedContent = `${initialContent.slice(0, insertOffset)}${INSERTED_TEXT}${initialContent.slice(insertOffset)}`
        expect(insertOffset).toBeGreaterThan(0)
        expect(insertOffset).toBeLessThan(initialContent.length)

        await selectEditorRange(textbox, { start: insertOffset, end: insertOffset })
        await page.keyboard.insertText(INSERTED_TEXT)
        await expectEditorState(textbox, editedContent, { start: insertOffset + INSERTED_TEXT.length, end: insertOffset + INSERTED_TEXT.length })

        await page.keyboard.press(UNDO_SHORTCUT)
        await expectEditorState(textbox, initialContent, { start: insertOffset, end: insertOffset })

        await page.keyboard.press(REDO_SHORTCUT)
        await expectEditorState(textbox, editedContent, { start: insertOffset + INSERTED_TEXT.length, end: insertOffset + INSERTED_TEXT.length })
    })

    test('선택 영역 굵게 서식을 되돌리면 원래 선택 영역이 복원되고 다시 실행하면 서식이 재적용된다', async ({ page }) => {
        const { textbox, undoButton, redoButton, initialContent } = await openEditor(page)
        const firstLineEnd = initialContent.indexOf('\n')
        const wordStart = initialContent.lastIndexOf(' ', firstLineEnd) + 1
        const selection = { start: wordStart, end: firstLineEnd }
        const selectedText = initialContent.slice(selection.start, selection.end)
        const boldContent = `${initialContent.slice(0, selection.start)}${BOLD_MARKER}${selectedText}${BOLD_MARKER}${initialContent.slice(selection.end)}`
        const boldSelection = { start: selection.start + BOLD_MARKER.length, end: selection.end + BOLD_MARKER.length }
        expect(selectedText.length).toBeGreaterThan(0)

        await selectEditorRange(textbox, selection)
        await page.keyboard.press(BOLD_SHORTCUT)
        await expectEditorState(textbox, boldContent, boldSelection)
        await expect(undoButton).toBeEnabled()

        await page.keyboard.press(UNDO_SHORTCUT)
        await expectEditorState(textbox, initialContent, selection)
        await expect(undoButton).toBeDisabled()
        await expect(redoButton).toBeEnabled()

        await page.keyboard.press(REDO_SHORTCUT)
        await expectEditorState(textbox, boldContent, { start: boldSelection.end, end: boldSelection.end })
        await expect(redoButton).toBeDisabled()
    })
})
