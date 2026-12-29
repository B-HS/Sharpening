import { expect, test, type Locator, type Page } from '@playwright/test'
import { ROUTE_PATH, SLOT, VIEWPORT } from '../support/constants'
import { readRect } from '../support/geometry'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const BLOCK_SELECTOR = '[data-slot="memo-block"]'
const KEYBOARD_BAR_SELECTOR = '[data-slot="memo-keyboard-bar"]'
const DROP_LINE_SELECTOR = '[data-slot="memo-drop-line"]'
const MEMO_TITLE = '주간 회의록'
const SWIPED_TITLE = '배포 순서'
const SWIPE_DISTANCE_PX = 140
const SWIPE_STEP_COUNT = 7
const SWIPE_STEP_MS = 16
const MS_PER_SECOND = 1000
const KEYBOARD_HEIGHT_PX = 291
const DRAG_STEP_COUNT = 6

const locateBlock = (page: Page, position: number) => page.locator(BLOCK_SELECTOR).nth(position - 1)

const locateField = (page: Page, position: number) => page.getByRole('textbox', { name: `${position}번째 줄`, exact: true })

const readKinds = (page: Page) => page.locator(BLOCK_SELECTOR).evaluateAll((blocks) => blocks.map((block) => block.getAttribute('data-kind')))

const placeCaret = (field: Locator, caret: number) =>
    field.evaluate((element, position) => {
        if (element instanceof HTMLTextAreaElement) {
            element.focus()
            element.setSelectionRange(position, position)
        }
    }, caret)

const openMemoOnPhone = (page: Page) => page.getByRole('button', { name: MEMO_TITLE }).click()

test.describe(`메모 작업 공간 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test.beforeEach(async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.MEMO_WORKSPACE)
    })

    test('폴더 트리를 방향키로 옮기고 접으며, 고른 폴더와 그 아래의 메모만 목록에 남는다', async ({ page }) => {
        const tree = page.locator(SLOT.SIDEBAR).getByRole('tree', { name: '폴더' })
        const work = tree.getByRole('treeitem', { name: /^업무/ })
        const home = tree.getByRole('treeitem', { name: /^개인/ })

        await work.focus()
        await page.keyboard.press('ArrowRight')
        await expect(tree.getByRole('treeitem', { name: /^웹/ })).toBeFocused()

        await page.keyboard.press('ArrowLeft')
        await expect(work).toBeFocused()

        await page.keyboard.press('ArrowLeft')
        await expect(work).toHaveAttribute('aria-expanded', 'false')
        await expect(tree.getByRole('treeitem')).toHaveCount(3)

        await page.keyboard.press('ArrowDown')
        await expect(home).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(home).toHaveAttribute('aria-selected', 'true')
        await expect(page.locator('[data-slot="memo-list-item"]')).toHaveCount(2)
    })

    test('Enter 로 줄을 나누고 Backspace 로 다시 합치며 커서가 이어진다', async ({ page }) => {
        const field = locateField(page, 1)
        const text = await field.inputValue()

        await placeCaret(field, 2)
        await page.keyboard.press('Enter')
        await expect(locateField(page, 2)).toBeFocused()
        await expect(field).toHaveValue(text.slice(0, 2))
        await expect(locateField(page, 2)).toHaveValue(text.slice(2))

        await page.keyboard.press('Backspace')
        await expect(field).toBeFocused()
        await expect(field).toHaveValue(text)
        expect(await field.evaluate((element) => (element instanceof HTMLTextAreaElement ? element.selectionStart : null))).toBe(2)
    })

    test('빗금으로 블록 넣기 메뉴를 열어 거르고 Enter 로 고른다', async ({ page }) => {
        await placeCaret(locateField(page, 1), 0)
        await page.keyboard.press('End')
        await page.keyboard.press('Control+End')
        await page.keyboard.press('Enter')
        await page.keyboard.type('/')

        const listbox = page.getByRole('listbox', { name: '블록 넣기' })
        await expect(listbox.getByRole('option')).toHaveCount(5)

        await page.keyboard.type('check')
        await expect(listbox.getByRole('option')).toHaveCount(1)
        await page.keyboard.press('Enter')
        await expect(listbox).toHaveCount(0)
        await expect(locateBlock(page, 2)).toHaveAttribute('data-kind', 'check')
        await expect(locateField(page, 2)).toBeFocused()
        await expect(locateField(page, 2)).toHaveValue('')

        await page.keyboard.type('/')
        await expect(listbox).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(listbox).toHaveCount(0)
        await expect(locateField(page, 2)).toHaveValue('/')
        await expect(locateField(page, 2)).toBeFocused()
    })

    test('손잡이를 끌면 놓을 자리에 선이 보이고 줄이 옮겨지며, 누르기만 하면 메뉴가 열린다', async ({ page }) => {
        const movedText = await locateField(page, 1).inputValue()
        await locateBlock(page, 1).hover()
        const handle = page.getByRole('button', { name: '1번째 줄 옮기기와 메뉴', exact: true })
        const handleRect = await readRect(handle)
        const targetRect = await readRect(locateBlock(page, 3))
        const x = handleRect.left + handleRect.width / 2

        await page.mouse.move(x, handleRect.top + handleRect.height / 2)
        await page.mouse.down()
        await page.mouse.move(x, targetRect.bottom - 1, { steps: DRAG_STEP_COUNT })
        await expect(page.locator(DROP_LINE_SELECTOR)).toHaveCount(1)
        await page.mouse.up()
        await expect(page.locator(DROP_LINE_SELECTOR)).toHaveCount(0)
        await expect(page.getByRole('menu')).toHaveCount(0)
        await expect(locateField(page, 3)).toHaveValue(movedText)

        await locateBlock(page, 3).hover()
        await page.getByRole('button', { name: '3번째 줄 옮기기와 메뉴', exact: true }).click()
        await page.getByRole('menuitem', { name: '위로 옮기기' }).click()
        await expect(locateField(page, 2)).toHaveValue(movedText)
    })

    test('글 도구는 글을 쓰던 자리를 지키고 줄의 모양과 들여쓰기를 바꾼다', async ({ page }) => {
        const field = locateField(page, 1)
        await field.click()
        await page.getByRole('button', { name: '인용', exact: true }).click()
        await expect(locateBlock(page, 1)).toHaveAttribute('data-kind', 'quote')
        await expect(field).toBeFocused()

        await page.getByRole('button', { name: '들여쓰기', exact: true }).click()
        await expect(page.getByRole('button', { name: '내어쓰기', exact: true })).toBeEnabled()
        await page.getByRole('button', { name: '인용', exact: true }).click()
        await expect(locateBlock(page, 1)).toHaveAttribute('data-kind', 'text')

        await page.getByRole('button', { name: '줄 아래로', exact: true }).click()
        await expect(locateField(page, 2)).toBeFocused()
    })

    test('찾기 창은 단축키로 열리고 찾은 낱말을 두 줄 결과에 표시하며 Enter 로 연다', async ({ page }) => {
        await page.keyboard.press('Control+k')
        const dialog = page.getByRole('dialog', { name: '메모 찾기' })
        await expect(dialog.getByRole('combobox')).toBeFocused()

        await page.keyboard.type('회의')
        await expect(dialog.getByRole('option')).toHaveCount(3)
        await expect(dialog.locator('mark').first()).toHaveText('회의')

        await page.keyboard.press('ArrowDown')
        await expect(dialog.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true')
        await page.keyboard.press('Enter')
        await expect(dialog).toHaveCount(0)
        await expect(page.getByRole('textbox', { name: '메모 제목' })).toHaveValue('분기 회고')
    })

    test('편집 이력은 목록 칸에 열리고 바뀐 줄을 글자로도 알리며, 되돌리면 본문이 그때로 돌아간다', async ({ page }) => {
        await page.getByRole('button', { name: '편집 이력', exact: true }).click()
        await expect(page.getByRole('region', { name: '편집 이력' })).toBeVisible()
        await expect(page.getByRole('region', { name: '메모 목록' })).toHaveCount(0)

        const rows = page.locator('[data-slot="memo-diff-row"]')
        await expect(rows).toHaveCount(7)
        await expect(rows.filter({ hasText: '더한 줄' })).toHaveCount(3)
        await expect(rows.filter({ hasText: '지운 줄' })).toHaveCount(1)

        await page.getByRole('switch', { name: '바뀐 것만' }).click()
        await expect(rows).toHaveCount(4)

        await page.getByRole('button', { name: '이 시점으로 되돌리기' }).click()
        await expect(page.getByRole('region', { name: '메모 목록' })).toBeVisible()
        expect(await readKinds(page)).toEqual(['text', 'heading', 'check', 'check', 'check', 'check'])
    })

    test('목록의 오른쪽 누르기 메뉴로 다른 메모를 옆 칸에 열고, 새 메모는 제목에서 시작한다', async ({ page }) => {
        await page.getByRole('button', { name: SWIPED_TITLE }).click({ button: 'right' })
        await page.getByRole('menuitem', { name: '옆에서 보기' }).click()
        const panel = page.getByRole('complementary', { name: '옆에서 보기' })
        await expect(panel.getByRole('heading', { name: SWIPED_TITLE })).toBeVisible()
        await expect(page.getByRole('textbox', { name: '메모 제목' })).toHaveValue(MEMO_TITLE)

        await page.getByRole('button', { name: '새 메모', exact: true }).click()
        await expect(page.getByRole('textbox', { name: '메모 제목' })).toBeFocused()
        await expect(page.getByRole('textbox', { name: '메모 제목' })).toHaveValue('')
    })
})

test.describe(`메모 작업 공간 터치 ${VIEWPORT.MOBILE.id}`, () => {
    applyViewport(VIEWPORT.MOBILE, { hasTouch: true, isMobile: true })

    test('목록의 줄을 왼쪽으로 밀면 버튼 세 개가 열리고, 닫힌 줄의 버튼에는 포커스가 가지 않는다', async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.MEMO_WORKSPACE)
        const row = page.locator('[data-slot="memo-swipe-row"]').filter({ hasText: SWIPED_TITLE })
        const actions = row.locator('[data-slot="memo-swipe-actions"]')
        await expect(actions).toHaveAttribute('inert', '')

        const rect = await readRect(row)
        const startX = rect.right - 24
        const y = rect.top + rect.height / 2
        const session = await page.context().newCDPSession(page)
        const startSeconds = Date.now() / MS_PER_SECOND
        const toTimestamp = (step: number) => startSeconds + (step * SWIPE_STEP_MS) / MS_PER_SECOND
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: startX, y }], timestamp: toTimestamp(0) })

        for (let step = 1; step <= SWIPE_STEP_COUNT; step += 1) {
            await session.send('Input.dispatchTouchEvent', {
                type: 'touchMove',
                touchPoints: [{ x: startX - (SWIPE_DISTANCE_PX * step) / SWIPE_STEP_COUNT, y }],
                timestamp: toTimestamp(step),
            })
        }

        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: toTimestamp(SWIPE_STEP_COUNT * 2) })
        await session.detach()
        await expect(row).toHaveAttribute('data-open', 'true')
        await expect(actions).not.toHaveAttribute('inert', '')

        await row.getByRole('button', { name: '고정', exact: true }).tap()
        await expect(row).toHaveAttribute('data-open', 'false')
        await expect(page.getByRole('region', { name: '고정', exact: true }).getByRole('button', { name: SWIPED_TITLE })).toBeVisible()
    })

    test('폴더, 목록, 본문을 한 칸씩 오가고 댓글은 아래에서 올라온다', async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.MEMO_WORKSPACE)
        await page.getByRole('button', { name: '폴더 보기' }).tap()
        await page.getByRole('treeitem', { name: /^업무/ }).tap()
        await expect(page.getByRole('heading', { name: '업무' })).toBeVisible()

        await openMemoOnPhone(page)
        await page.getByRole('button', { name: /^댓글 \d+개$/ }).tap()
        await expect(page.locator('[data-slot="drawer-content"]')).toBeVisible()
        await page.keyboard.press('Escape')
        await page.getByRole('button', { name: '목록으로' }).tap()
        await expect(page.getByRole('region', { name: '메모 목록' })).toBeVisible()
    })

    test('글을 쓰는 동안만 도구 막대가 보이고, 키보드가 올라오면 그 바로 위에 붙는다', async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.MEMO_WORKSPACE)
        await openMemoOnPhone(page)
        const keyboardBar = page.locator(KEYBOARD_BAR_SELECTOR)
        await expect(keyboardBar).toHaveCount(0)

        await locateField(page, 1).tap()
        await expect(keyboardBar).toBeVisible()

        await page.evaluate((keyboardHeight) => {
            const viewport = window.visualViewport

            if (viewport) {
                Object.defineProperty(viewport, 'height', { configurable: true, value: window.innerHeight - keyboardHeight })
                viewport.dispatchEvent(new Event('resize'))
            }
        }, KEYBOARD_HEIGHT_PX)
        await waitForLayoutFrames(page)
        expect((await readRect(keyboardBar)).bottom).toBe(VIEWPORT.MOBILE.height - KEYBOARD_HEIGHT_PX)

        await keyboardBar.getByRole('button', { name: '체크리스트' }).tap()
        await expect(locateBlock(page, 1)).toHaveAttribute('data-kind', 'check')
        await expect(locateField(page, 1)).toBeFocused()

        await keyboardBar.getByRole('button', { name: '키보드 닫기' }).tap()
        await expect(keyboardBar).toHaveCount(0)
    })
})
