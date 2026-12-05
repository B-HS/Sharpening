import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test'
import { ROUTE_PATH, VIEWPORT } from '../support/constants'
import {
    locateSeriesStripViewport,
    readHorizontalScroll,
    readWindowScroll,
    SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME,
    SERIES_STRIP_OVERFLOW_VIEWPORTS,
    SERIES_STRIP_REGION_NAME,
    SERIES_STRIP_STATIC_VIEWPORTS,
    VIRTUAL_SCROLL_SLOT,
} from '../support/interaction'
import { gotoStable, gotoStableWithPausedClock, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const FAKE_FRAME_MS = 16
const DRAG_DISTANCE_PX = 160
const DRAG_STEP_COUNT = 8
const DRAG_START_RATIO = 0.8
const PHYSICS_FRAME_MS = 16.667
const INERTIA_FRICTION_PER_FRAME = 0.94
const INERTIA_STOP_VELOCITY_PX_PER_MS = 0.02
const RELEASE_VELOCITY_MAX_PX_PER_MS = 3.2
const INERTIA_DECAY_FRAME_COUNT = Math.ceil(
    Math.log(INERTIA_STOP_VELOCITY_PX_PER_MS / RELEASE_VELOCITY_MAX_PX_PER_MS) / Math.log(INERTIA_FRICTION_PER_FRAME),
)
const INERTIA_STOP_BOUND_MS = Math.ceil((INERTIA_DECAY_FRAME_COUNT + 1) * PHYSICS_FRAME_MS)
const WHEEL_DELTA_PX = 240
const WHEEL_PASS_THROUGH_DELTA_PX = 120
const HIDE_DELAY_MS = 1200
const ALWAYS_VISIBLE_PADDING_PX = '12px'
const NO_PADDING_PX = '0px'
const TOUCH_SWIPE_DISTANCE_PX = 300
const TOUCH_SWIPE_STEP_COUNT = 20
const TOUCH_SWIPE_STEP_MS = 16
const TOUCH_RELEASE_HOLD_MS = 200
const MS_PER_SECOND = 1000
const POINTER_LOG_STORAGE_KEY = 'e2e-series-strip-pointer-log'
const POINTER_LOG_SEPARATOR = '\n'
const DRAGGING_ATTRIBUTE = 'data-dragging'
const LOGGED_POINTER_EVENT_TYPES = ['pointerdown', 'pointercancel', 'pointerup']
const NATIVE_TOUCH_PAN_POINTER_LOG = ['pointerdown:touch', 'pointercancel:touch']

const readViewportCenter = async (locator: Locator) => {
    const box = await locator.boundingBox()
    expect(box).not.toBeNull()
    return {
        x: Math.round((box?.x ?? 0) + (box?.width ?? 0) / 2),
        y: Math.round((box?.y ?? 0) + (box?.height ?? 0) / 2),
        startX: Math.round((box?.x ?? 0) + (box?.width ?? 0) * DRAG_START_RATIO),
    }
}

const expectInertiaSettles = async (page: Page, scrollViewport: Locator, releasedScrollLeft: number) => {
    await page.clock.runFor(FAKE_FRAME_MS)
    const coastingScrollLeft = (await readHorizontalScroll(scrollViewport)).scrollLeft
    expect(coastingScrollLeft).toBeGreaterThan(releasedScrollLeft)

    await page.clock.runFor(INERTIA_STOP_BOUND_MS)
    const settled = await readHorizontalScroll(scrollViewport)
    await page.clock.runFor(INERTIA_STOP_BOUND_MS)

    expect((await readHorizontalScroll(scrollViewport)).scrollLeft).toBe(settled.scrollLeft)
    expect(settled.scrollLeft).toBeGreaterThan(coastingScrollLeft)
    expect(settled.scrollLeft).toBeLessThan(settled.maxScrollLeft)
}

const startPointerLog = (scrollViewport: Locator) =>
    scrollViewport.evaluate(
        (element, { storageKey, separator, draggingAttribute, eventTypes }) => {
            const appendEntry = (entry: string) => {
                const previous = sessionStorage.getItem(storageKey)
                sessionStorage.setItem(storageKey, previous === null ? entry : `${previous}${separator}${entry}`)
            }

            sessionStorage.removeItem(storageKey)
            new MutationObserver((records) => {
                for (const record of records) {
                    appendEntry(`${draggingAttribute}:${record.oldValue ?? ''}->${element.getAttribute(draggingAttribute) ?? ''}`)
                }
            }).observe(element, { attributes: true, attributeFilter: [draggingAttribute], attributeOldValue: true })
            for (const eventType of eventTypes) {
                element.addEventListener(
                    eventType,
                    (event) => {
                        if (event instanceof PointerEvent) {
                            appendEntry(`${eventType}:${event.pointerType}`)
                        }
                    },
                    true,
                )
            }
        },
        {
            storageKey: POINTER_LOG_STORAGE_KEY,
            separator: POINTER_LOG_SEPARATOR,
            draggingAttribute: DRAGGING_ATTRIBUTE,
            eventTypes: LOGGED_POINTER_EVENT_TYPES,
        },
    )

const touchSwipeAndReadPointerLog = async (
    page: Page,
    cdpSession: CDPSession,
    center: { x: number; y: number },
    distance: { x: number; y: number },
) => {
    await page.evaluate((storageKey) => sessionStorage.removeItem(storageKey), POINTER_LOG_STORAGE_KEY)
    const startSeconds = Date.now() / MS_PER_SECOND
    const toTimestamp = (elapsedMs: number) => startSeconds + elapsedMs / MS_PER_SECOND

    await cdpSession.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: center.x, y: center.y }], timestamp: toTimestamp(0) })
    for (const step of Array.from({ length: TOUCH_SWIPE_STEP_COUNT }, (_, index) => index + 1)) {
        await cdpSession.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: center.x + (distance.x * step) / TOUCH_SWIPE_STEP_COUNT, y: center.y + (distance.y * step) / TOUCH_SWIPE_STEP_COUNT }],
            timestamp: toTimestamp(step * TOUCH_SWIPE_STEP_MS),
        })
    }
    await cdpSession.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
        timestamp: toTimestamp(TOUCH_SWIPE_STEP_COUNT * TOUCH_SWIPE_STEP_MS + TOUCH_RELEASE_HOLD_MS),
    })
    await waitForLayoutFrames(page)

    return page.evaluate(
        ({ storageKey, separator }) => (sessionStorage.getItem(storageKey) ?? '').split(separator).filter((entry) => entry.length > 0),
        { storageKey: POINTER_LOG_STORAGE_KEY, separator: POINTER_LOG_SEPARATOR },
    )
}

test.describe('VirtualScroll 가로 시리즈 레일 인터랙션', () => {
    for (const viewport of SERIES_STRIP_OVERFLOW_VIEWPORTS) {
        test.describe(`${viewport.id} 관성 모션 허용`, () => {
            applyViewport(viewport, { reducedMotion: 'no-preference' })

            test('마우스 드래그를 놓은 뒤 관성으로 더 진행하고 유한 시간 안에 정지한다', async ({ page }) => {
                await gotoStableWithPausedClock(page, ROUTE_PATH.TECH_BLOG)
                const scrollViewport = locateSeriesStripViewport(page)
                await scrollViewport.scrollIntoViewIfNeeded()

                const initial = await readHorizontalScroll(scrollViewport)
                expect(initial.scrollLeft).toBe(0)
                expect(initial.maxScrollLeft).toBeGreaterThan(DRAG_DISTANCE_PX)

                const center = await readViewportCenter(scrollViewport)
                await page.mouse.move(center.startX, center.y)
                await page.mouse.down()

                for (const step of Array.from({ length: DRAG_STEP_COUNT }, (_, index) => index + 1)) {
                    await page.clock.runFor(FAKE_FRAME_MS)
                    await page.mouse.move(center.startX - (DRAG_DISTANCE_PX * step) / DRAG_STEP_COUNT, center.y)
                }

                await expect(scrollViewport).toHaveAttribute('data-dragging', 'true')
                await page.mouse.up()
                await expect(scrollViewport).toHaveAttribute('data-dragging', 'false')

                const released = await readHorizontalScroll(scrollViewport)
                expect(released.scrollLeft).toBe(DRAG_DISTANCE_PX)

                await expectInertiaSettles(page, scrollViewport, released.scrollLeft)
            })

            test('세로 휠 입력을 가로 관성 이동으로 변환하고 문서 세로 스크롤은 그대로 둔다', async ({ page }) => {
                await gotoStableWithPausedClock(page, ROUTE_PATH.TECH_BLOG)
                const scrollViewport = locateSeriesStripViewport(page)
                await scrollViewport.scrollIntoViewIfNeeded()

                const windowBefore = await readWindowScroll(page)
                const center = await readViewportCenter(scrollViewport)
                await page.mouse.move(center.x, center.y)
                await page.mouse.wheel(0, WHEEL_DELTA_PX)

                await expectInertiaSettles(page, scrollViewport, 0)
                expect(await readWindowScroll(page)).toEqual(windowBefore)
            })
        })

        test.describe(`${viewport.id} 모션 감소`, () => {
            applyViewport(viewport)

            test('세로 휠 입력을 같은 양의 가로 이동으로 바꾸고 오른쪽 끝에서는 문서 세로 스크롤로 넘긴다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const scrollViewport = locateSeriesStripViewport(page)
                await scrollViewport.scrollIntoViewIfNeeded()

                const windowBefore = await readWindowScroll(page)
                const { maxScrollLeft } = await readHorizontalScroll(scrollViewport)
                const center = await readViewportCenter(scrollViewport)
                await page.mouse.move(center.x, center.y)

                await page.mouse.wheel(0, WHEEL_DELTA_PX)
                await expect.poll(async () => (await readHorizontalScroll(scrollViewport)).scrollLeft).toBe(WHEEL_DELTA_PX)

                await page.mouse.wheel(0, maxScrollLeft)
                await expect.poll(async () => (await readHorizontalScroll(scrollViewport)).scrollLeft).toBe(maxScrollLeft)
                expect(await readWindowScroll(page)).toEqual(windowBefore)

                await page.mouse.wheel(0, WHEEL_PASS_THROUGH_DELTA_PX)
                await expect.poll(async () => (await readWindowScroll(page)).scrollY).toBe(windowBefore.scrollY + WHEEL_PASS_THROUGH_DELTA_PX)
                expect((await readHorizontalScroll(scrollViewport)).scrollLeft).toBe(maxScrollLeft)
            })

            test('alwaysVisible 스위치에 따라 가로 스크롤바 상시 표시와 자동 숨김이 바뀐다', async ({ page }) => {
                await gotoStableWithPausedClock(page, ROUTE_PATH.TECH_BLOG)
                const strip = page.getByRole('region', { name: SERIES_STRIP_REGION_NAME })
                const scrollViewport = locateSeriesStripViewport(page)
                const track = strip.locator(VIRTUAL_SCROLL_SLOT.TRACK_X)
                const alwaysVisibleSwitch = strip.getByRole('switch', { name: SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME })
                await scrollViewport.scrollIntoViewIfNeeded()

                await expect(alwaysVisibleSwitch).toBeChecked()
                await expect(track).toHaveAttribute('data-scrollable', 'true')
                await expect(track).toHaveAttribute('data-visible', 'true')
                await expect(track).toHaveCSS('opacity', '1')
                await expect(scrollViewport).toHaveCSS('padding-bottom', ALWAYS_VISIBLE_PADDING_PX)
                await page.clock.runFor(HIDE_DELAY_MS)
                await expect(track).toHaveAttribute('data-visible', 'true')

                await alwaysVisibleSwitch.click()
                await expect(alwaysVisibleSwitch).not.toBeChecked()
                await expect(track).toHaveAttribute('data-visible', 'false')
                await expect(track).toHaveCSS('opacity', '0')
                await expect(scrollViewport).toHaveCSS('padding-bottom', NO_PADDING_PX)

                await scrollViewport.hover()
                await expect(track).toHaveAttribute('data-visible', 'true')
                await alwaysVisibleSwitch.hover()
                await page.clock.runFor(HIDE_DELAY_MS - 1)
                await expect(track).toHaveAttribute('data-visible', 'true')
                await page.clock.runFor(1)
                await expect(track).toHaveAttribute('data-visible', 'false')
                await expect(track).toHaveCSS('opacity', '0')

                await alwaysVisibleSwitch.click()
                await expect(alwaysVisibleSwitch).toBeChecked()
                await expect(track).toHaveAttribute('data-visible', 'true')
                await expect(scrollViewport).toHaveCSS('padding-bottom', ALWAYS_VISIBLE_PADDING_PX)
                await page.clock.runFor(HIDE_DELAY_MS)
                await expect(track).toHaveAttribute('data-visible', 'true')
                await expect(track).toHaveCSS('opacity', '1')
            })
        })
    }

    for (const viewport of SERIES_STRIP_STATIC_VIEWPORTS) {
        test.describe(`${viewport.id} 넘침 없음`, () => {
            applyViewport(viewport)

            test('가로로 넘치지 않으면 alwaysVisible 이어도 스크롤바를 표시하지 않는다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const strip = page.getByRole('region', { name: SERIES_STRIP_REGION_NAME })
                const scrollViewport = locateSeriesStripViewport(page)
                const track = strip.locator(VIRTUAL_SCROLL_SLOT.TRACK_X)

                expect((await readHorizontalScroll(scrollViewport)).maxScrollLeft).toBe(0)
                await expect(strip.getByRole('switch', { name: SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME })).toBeChecked()
                await expect(track).toHaveAttribute('data-scrollable', 'false')
                await expect(track).toHaveAttribute('data-visible', 'false')

                await scrollViewport.hover()
                await expect(track).toHaveAttribute('data-visible', 'false')
                await expect(track).toHaveCSS('opacity', '0')
            })
        })
    }

    test.describe(`${VIEWPORT.MOBILE.id} 터치`, () => {
        applyViewport(VIEWPORT.MOBILE, { hasTouch: true, isMobile: true })

        test('터치 스와이프는 JS 드래그를 거치지 않고 네이티브 스크롤로 통과해 가로 레일과 문서 세로 스크롤이 모두 움직인다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const scrollViewport = locateSeriesStripViewport(page)
            await scrollViewport.scrollIntoViewIfNeeded()
            const center = await readViewportCenter(scrollViewport)
            const cdpSession = await page.context().newCDPSession(page)
            await startPointerLog(scrollViewport)

            const windowBefore = await readWindowScroll(page)
            const horizontalPointerLog = await touchSwipeAndReadPointerLog(page, cdpSession, center, { x: -TOUCH_SWIPE_DISTANCE_PX, y: 0 })

            expect(horizontalPointerLog).toEqual(NATIVE_TOUCH_PAN_POINTER_LOG)
            await expect(scrollViewport).toHaveAttribute(DRAGGING_ATTRIBUTE, 'false')
            const afterHorizontal = await readHorizontalScroll(scrollViewport)
            expect(afterHorizontal.scrollLeft).toBeGreaterThan(0)
            expect(await readWindowScroll(page)).toEqual(windowBefore)

            const verticalPointerLog = await touchSwipeAndReadPointerLog(page, cdpSession, center, { x: 0, y: -TOUCH_SWIPE_DISTANCE_PX })

            expect(verticalPointerLog).toEqual(NATIVE_TOUCH_PAN_POINTER_LOG)
            const windowAfterVertical = await readWindowScroll(page)
            expect(windowAfterVertical.scrollY).toBeGreaterThan(windowBefore.scrollY)
            expect(windowAfterVertical.scrollX).toBe(0)
            expect((await readHorizontalScroll(scrollViewport)).scrollLeft).toBe(afterHorizontal.scrollLeft)
        })
    })
})
