import { expect, test, type Page } from '@playwright/test'
import {
    BELOW_LG_VIEWPORTS,
    COARSE_POINTER_QUERY,
    EDITOR_TAB_NAME,
    HEADER_HEIGHT_DESKTOP_PX,
    LG_UP_VIEWPORTS,
    ROUTE_PATH,
    SLOT,
    TOC_RAIL_WIDTH_PX,
    VIEWPORT,
} from '../support/constants'
import { findComponentDocPage, readTokenColor } from '../support/component-docs'
import { readDocumentOverflow, readRect } from '../support/geometry'
import { installReactRenderCounter, readReactRenderStats, readWindowScroll, SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME } from '../support/interaction'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const TOC_ITEM_SELECTOR = '[data-bscroll-toc="true"]'
const TOC_INDICATOR_SLOT = 'scrollbar-toc'
const TOC_RAIL_SLOT = 'scrollbar-toc-rail'
const ARTICLE_HEADING_SELECTOR = '#markdown-article article :is(h1, h2, h3, h4, h5, h6)'
const TOC_SCROLL_OFFSET_PX = HEADER_HEIGHT_DESKTOP_PX
const TOC_COLLAPSED_HEIGHT_PX = '2px'
const TOC_EXPANDED_HEIGHT_PX = '22px'
const TOC_EXPANDED_WIDTH_PX = '168px'
const TOC_COLLAPSED_DEFAULT_WIDTH_PX = '12px'
const TOC_COLLAPSED_WIDTH_BY_LEVEL: Record<string, string> = { '1': '18px', '2': '14px', '3': '10px' }
const CATEGORY_NAV_NAME = '카테고리 필터'
const SHRINKING_CATEGORY_NAME = /성능·물리/
const MIN_SHIFTED_TARGET_COUNT = 2
const READER_SECTION_SELECTOR = '#markdown-article'
const HEIGHT_PRESERVING_SHIFT_PX = 40
const TOC_RAIL_VIEWPORTS = [{ id: 'lg-1024x768', width: 1024, height: 768 }, ...LG_UP_VIEWPORTS]
const NO_ACTIVE_INDEX = -1
const MIN_PINNED_UNREACHABLE_TARGET_COUNT = 2
const TOC_ACTIVE_VALUE = 'true'
const TOC_ARIA_CURRENT_VALUE = 'location'
const REPLACED_ITEM_MARKER_ATTRIBUTE = 'data-e2e-replaced'
const RERENDER_ACTIVE_INDEX = 1
const SCROLLBAR_TOC_PROP_KEYS = ['containerRef', 'contentKey']
const READER_TAB_NAME = '아티클 리더 & Scrollbar TOC'
const INACTIVE_TONE_HEADING_LEVEL = '2'
const TOC_COLOR_TRANSITION_PROPERTIES = ['background-color', 'color']
const TOC_TRANSITION_DURATION = '0.15s'
const TOC_TRANSITION_TIMING_FUNCTION = 'cubic-bezier(0.2, 0, 0, 1)'
const REDUCED_MOTION_TRANSITION_DURATION = '1e-05s'
const ARTICLE_SELECTOR = '#markdown-article article'
const DEFAULT_RIGHT_OFFSET_PX = 8
const MAX_COLLAPSED_WIDTH_PX = 18
const RIGHT_TO_LEFT = 'rtl'
const SKIPPED_HEADINGS_HTML = '<h2 hidden>숨은 헤딩</h2><h2 style="display: none">감춘 헤딩</h2><h2>   </h2>'
const LONG_DOCUMENT_HEADING_COUNT = 200
const LONG_DOCUMENT_SECTION_HEIGHT_PX = 320
const BUBBLED_CLICK_COUNT_KEY = '__scrollbarTocBubbledClicks'
const FOCUS_RING_TOKEN = '--sp-ring'
const IDLE_BORDER_TOKEN = '--sp-border'
const OUTLINE_NONE = 'none'
const SELECTOR_CONTAINER_DOC = findComponentDocPage('scrollbar-toc')
const SELECTOR_CONTAINER_SELECTOR = '[data-slot="component-doc-sections"]'
const REPLACED_CONTAINER_LABELS = ['교체된 본문 첫 절', '교체된 본문 둘째 절']
const REPLACED_CONTAINER_SECTION_HEIGHT_PX = 1200
const APPENDED_HEADING_LABEL = '교체 뒤 추가한 절'
const DUPLICATE_HEADING_TEXT = '같은 제목의 절'
const DUPLICATE_SECTION_HEIGHT_PX = 1200
const DUPLICATE_HEADING_COUNT = 2
const FOCUS_RESTORE_ITEM_INDEX = 1
const TOC_HEADING_COUNT_ATTRIBUTE = 'data-heading-count'
const TOC_TRACK_INSET_PX = 4
const TOC_TRACK_TOP_PX = TOC_SCROLL_OFFSET_PX + TOC_TRACK_INSET_PX
const SHORTER_TRACK_VIEWPORT_HEIGHT_PX = 720
const TOC_LABEL_OFFSET_PROPERTY = '--scrollbar-toc-label-offset'
const TOC_COLLAPSED_HEIGHT = Number.parseFloat(TOC_COLLAPSED_HEIGHT_PX)
const TOC_EXPANDED_HEIGHT = Number.parseFloat(TOC_EXPANDED_HEIGHT_PX)
const TOC_LABEL_CENTERING_OFFSET_PX = (TOC_COLLAPSED_HEIGHT - TOC_EXPANDED_HEIGHT) / 2
const TOC_ITEM_GAP_PX = 4
const TOC_MARKER_PITCH_PX = TOC_COLLAPSED_HEIGHT + TOC_ITEM_GAP_PX
const WINDOW_SCROLL_TRACK_SELECTOR = '[data-slot="virtual-scroll"][data-mode="window"] [data-slot="virtual-scroll-track-y"]'
const WINDOW_SCROLL_THUMB_SELECTOR = '[data-slot="virtual-scroll"][data-mode="window"] [data-slot="virtual-scroll-thumb-y"]'
const THUMB_ALIGNMENT_TOLERANCE_PX = 0.5
const STICKY_SUB_BAR_SCROLL_PADDING_PX = 84
const DOC_HEADING_SELECTOR = `${SELECTOR_CONTAINER_SELECTOR} h2`
const POINTER_REST_POSITION = { x: 0, y: 0 }
const SCROLLBAR_REVEAL_WHEEL_DELTA_PX = 120
const SCROLL_TRACK_VISIBLE_STATE = 'true'
const SCROLL_TRACK_POINTER_INSET_PX = 3
const WINDOW_SCROLLBAR_SLOTS = ['virtual-scroll-track-y', 'virtual-scroll-thumb-y']
const LAYOUT_UNIT_PX = 1 / 64
const CONTENT_POINTER_OFFSET_PX = 200

const readArticleHeadings = (page: Page) =>
    page
        .locator(ARTICLE_HEADING_SELECTOR)
        .evaluateAll((headings) => headings.map((heading) => ({ text: heading.textContent ?? '', level: heading.tagName.slice(1) })))

type HeadingScrollTarget = Awaited<ReturnType<typeof readHeadingScrollTargets>>[number]

const appendTrailingScrollRoom = async (page: Page) => {
    await page.evaluate(() => {
        const scrollRoom = document.createElement('div')
        scrollRoom.style.height = `${window.innerHeight}px`
        scrollRoom.style.flexShrink = '0'
        document.body.append(scrollRoom)
    })
    await expect(page.locator(SLOT.GO_TO_TOP_RAIL)).toHaveCount(1)
    await waitForLayoutFrames(page)
    await waitForLayoutFrames(page)
}

const readHeadingScrollTargets = (page: Page) =>
    page.locator(ARTICLE_HEADING_SELECTOR).evaluateAll((headings, scrollOffset) => {
        const maxScrollY = document.documentElement.scrollHeight - window.innerHeight

        return headings.map((heading) => {
            const offsetTop = heading.getBoundingClientRect().top + window.scrollY

            return { text: heading.textContent ?? '', offsetTop, scrollY: Math.floor(offsetTop - scrollOffset), maxScrollY }
        })
    }, TOC_SCROLL_OFFSET_PX)

const expectDistinctReachableTargets = (targets: HeadingScrollTarget[]) => {
    expect(targets.length).toBeGreaterThan(1)
    expect(new Set(targets.map((target) => target.scrollY)).size).toBe(targets.length)
    for (const target of targets) {
        expect(target.scrollY).toBeGreaterThan(0)
        expect(target.scrollY).toBeLessThanOrEqual(target.maxScrollY)
    }
}

const readClampedScrollTarget = (target: HeadingScrollTarget) => Math.min(target.scrollY, target.maxScrollY)

const findExpectedActiveIndexAtDocumentEnd = (targets: HeadingScrollTarget[], scrollY: number) =>
    targets.findLastIndex((target) => readClampedScrollTarget(target) <= scrollY)

const countUnreachableTargets = (targets: HeadingScrollTarget[]) => targets.filter((target) => target.scrollY > target.maxScrollY).length

const expectTocClickScrollsFromTop = async (page: Page, target: HeadingScrollTarget, minHeadingTop: number) => {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    expect((await readWindowScroll(page)).scrollY).toBe(0)

    await page.locator(TOC_ITEM_SELECTOR).getByText(target.text, { exact: true }).click()

    await expect.poll(async () => (await readWindowScroll(page)).scrollY).toBe(readClampedScrollTarget(target))
    const headingRect = await readRect(page.locator(ARTICLE_HEADING_SELECTOR).getByText(target.text, { exact: true }))
    expect(headingRect.top).toBeGreaterThanOrEqual(minHeadingTop)
}

const scrollWindowTo = async (page: Page, top: number) => {
    await page.evaluate((scrollTop) => window.scrollTo({ top: scrollTop, behavior: 'instant' }), top)
    expect((await readWindowScroll(page)).scrollY).toBe(top)
}

const readActiveTocItems = (page: Page) =>
    page
        .locator(TOC_ITEM_SELECTOR)
        .evaluateAll((items) =>
            items.flatMap((item, index) =>
                item.hasAttribute('data-active') || item.hasAttribute('aria-current')
                    ? [{ index, dataActive: item.getAttribute('data-active'), ariaCurrent: item.getAttribute('aria-current') }]
                    : [],
            ),
        )

const expectActiveTocItem = async (page: Page, expectedIndex: number) => {
    await waitForLayoutFrames(page)
    expect(await readActiveTocItems(page)).toEqual(
        expectedIndex === NO_ACTIVE_INDEX ? [] : [{ index: expectedIndex, dataActive: TOC_ACTIVE_VALUE, ariaCurrent: TOC_ARIA_CURRENT_VALUE }],
    )
}

const findExpectedActiveIndex = (targets: HeadingScrollTarget[], scrollY: number) => targets.findLastIndex((target) => target.scrollY <= scrollY)

const markTocItemsReplaced = (page: Page) =>
    page
        .locator(TOC_ITEM_SELECTOR)
        .evaluateAll((items, marker) => items.forEach((item) => item.setAttribute(marker, 'true')), REPLACED_ITEM_MARKER_ATTRIBUTE)

const expectTocItemsReplaced = async (page: Page, itemCount: number) => {
    await expect(page.locator(`[${REPLACED_ITEM_MARKER_ATTRIBUTE}]`)).toHaveCount(0)
    await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(itemCount)
}

const readTokenColors = async (page: Page) => ({
    foreground: await readTokenColor(page, '--sp-foreground'),
    mutedForeground: await readTokenColor(page, '--sp-muted-foreground'),
})

const readTocItemAppearance = (page: Page, index: number) =>
    page
        .locator(TOC_ITEM_SELECTOR)
        .nth(index)
        .evaluate((item) => {
            const rect = item.getBoundingClientRect()
            const style = getComputedStyle(item)
            const durations = style.transitionDuration.split(', ')
            const timingFunctions = style.transitionTimingFunction.split(/,\s(?![^(]*\))/)
            const transitions = style.transitionProperty.split(', ').map((property, propertyIndex) => ({
                property,
                duration: durations[propertyIndex % durations.length],
                timingFunction: timingFunctions[propertyIndex % timingFunctions.length],
            }))

            return {
                rect: { top: rect.top, right: rect.right, width: rect.width, height: rect.height },
                backgroundColor: style.backgroundColor,
                color: style.color,
                transitions,
            }
        })

const readTocItemTops = (page: Page) => page.locator(TOC_ITEM_SELECTOR).evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top))

const readTocItemPlacements = (page: Page) =>
    page.locator(TOC_ITEM_SELECTOR).evaluateAll(
        (items, indicatorSlot) =>
            items.map((item) => {
                const rect = item.getBoundingClientRect()
                const underlying = document
                    .elementsFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
                    .find((element) => !element.closest(`[data-slot="${indicatorSlot}"]`))

                return {
                    top: rect.top,
                    right: rect.right,
                    bottom: rect.bottom,
                    left: rect.left,
                    underlyingSlot: underlying?.getAttribute('data-slot') ?? underlying?.tagName ?? '',
                }
            }),
        TOC_INDICATOR_SLOT,
    )

test.describe('ScrollbarToc 클릭 이동', () => {
    for (const viewport of LG_UP_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('헤딩마다 수준이 표시된 인디케이터를 렌더링하고 호버하면 라벨 폭으로 펼친다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const headings = await readArticleHeadings(page)
                const tocItems = page.locator(TOC_ITEM_SELECTOR)
                expect(headings.length).toBeGreaterThan(1)

                await expect(tocItems).toHaveCount(headings.length)
                expect(await tocItems.evaluateAll((items) => items.map((item) => item.tagName))).toEqual(headings.map(() => 'BUTTON'))
                expect(
                    await tocItems.evaluateAll((items) =>
                        items.map((item) => ({ text: item.textContent ?? '', level: item.getAttribute('data-heading-level') ?? '' })),
                    ),
                ).toEqual(headings)

                for (const [index, heading] of headings.entries()) {
                    await expect(tocItems.nth(index)).toHaveCSS('height', TOC_COLLAPSED_HEIGHT_PX)
                    await expect(tocItems.nth(index)).toHaveCSS(
                        'width',
                        TOC_COLLAPSED_WIDTH_BY_LEVEL[heading.level] ?? TOC_COLLAPSED_DEFAULT_WIDTH_PX,
                    )
                }

                await tocItems.first().hover()
                for (const index of headings.keys()) {
                    await expect(tocItems.nth(index)).toHaveCSS('height', TOC_EXPANDED_HEIGHT_PX)
                    await expect(tocItems.nth(index)).toHaveCSS('width', TOC_EXPANDED_WIDTH_PX)
                }
            })

            test('항목을 클릭하면 문서 스크롤 패딩인 sticky 헤더 높이만큼 띄운 헤딩 위치로 이동한다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await appendTrailingScrollRoom(page)
                const themeBarRect = await readRect(page.locator(SLOT.THEME_BAR))
                expect(themeBarRect.height).toBe(TOC_SCROLL_OFFSET_PX)
                await expect(page.locator('html')).toHaveCSS('scroll-padding-top', `${TOC_SCROLL_OFFSET_PX}px`)

                const targets = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targets)
                await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)

                for (const target of targets) {
                    await expectTocClickScrollsFromTop(page, target, themeBarRect.bottom)
                }
            })

            test('본문 위쪽 레이아웃이 바뀌면 인디케이터 위치를 다시 계산한다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const initialTocTops = await readTocItemTops(page)
                expect(initialTocTops.length).toBeGreaterThan(1)

                await page.getByRole('switch', { name: SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME }).click()
                await expect.poll(() => readTocItemTops(page)).not.toEqual(initialTocTops)
                await waitForLayoutFrames(page)
                const recalculatedTocTops = await readTocItemTops(page)

                await page.evaluate(() => window.dispatchEvent(new Event('resize')))
                await waitForLayoutFrames(page)
                expect(await readTocItemTops(page)).toEqual(recalculatedTocTops)
            })
        })
    }

    for (const viewport of LG_UP_VIEWPORTS) {
        test.describe(`${viewport.id} 레이아웃 변경 후 클릭`, () => {
            applyViewport(viewport)

            test('본문 위쪽 레이아웃이 바뀐 뒤 클릭해도 클릭 시점의 헤딩 위치로 이동한다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await appendTrailingScrollRoom(page)
                const themeBarRect = await readRect(page.locator(SLOT.THEME_BAR))
                const targetsBeforeShift = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targetsBeforeShift)

                await page.getByRole('switch', { name: SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME }).click()
                await page.getByRole('navigation', { name: CATEGORY_NAV_NAME }).getByRole('button', { name: SHRINKING_CATEGORY_NAME }).click()
                await waitForLayoutFrames(page)

                const targetsAfterShift = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targetsAfterShift)
                expect(targetsAfterShift.map((target) => target.text)).toEqual(targetsBeforeShift.map((target) => target.text))
                for (const [index, target] of targetsAfterShift.entries()) {
                    expect(target.offsetTop).toBeLessThan(targetsBeforeShift[index].offsetTop)
                }
                expect(
                    targetsAfterShift.filter((target, index) => target.scrollY !== targetsBeforeShift[index].scrollY).length,
                ).toBeGreaterThanOrEqual(MIN_SHIFTED_TARGET_COUNT)

                for (const target of targetsAfterShift) {
                    await expectTocClickScrollsFromTop(page, target, themeBarRect.bottom)
                }
            })

            test('문서 높이가 그대로인 채 본문만 밀려 재계산이 일어나지 않아도 클릭 시점의 헤딩 위치로 이동한다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await appendTrailingScrollRoom(page)
                const themeBarRect = await readRect(page.locator(SLOT.THEME_BAR))
                const targetsBeforeShift = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targetsBeforeShift)
                const tocTopsBeforeShift = await readTocItemTops(page)
                expect(tocTopsBeforeShift.length).toBe(targetsBeforeShift.length)
                const documentHeightBeforeShift = await page.evaluate(() => document.documentElement.scrollHeight)

                await page.locator(READER_SECTION_SELECTOR).evaluate((section, shiftPx) => {
                    if (section instanceof HTMLElement) {
                        section.style.position = 'relative'
                        section.style.top = `${shiftPx}px`
                    }
                }, HEIGHT_PRESERVING_SHIFT_PX)
                await waitForLayoutFrames(page)

                const targetsAfterShift = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targetsAfterShift)
                expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(documentHeightBeforeShift)
                expect(await readTocItemTops(page)).toEqual(tocTopsBeforeShift)
                for (const [index, target] of targetsAfterShift.entries()) {
                    expect(target.offsetTop).toBeGreaterThan(targetsBeforeShift[index].offsetTop)
                }
                expect(
                    targetsAfterShift.filter((target, index) => target.scrollY !== targetsBeforeShift[index].scrollY).length,
                ).toBeGreaterThanOrEqual(MIN_SHIFTED_TARGET_COUNT)

                for (const target of targetsAfterShift) {
                    await expectTocClickScrollsFromTop(page, target, themeBarRect.bottom)
                }
            })
        })
    }

    for (const viewport of TOC_RAIL_VIEWPORTS) {
        test.describe(`${viewport.id} 인디케이터 레일`, () => {
            applyViewport(viewport)

            test('인디케이터는 어느 스크롤 위치에서도 본문과 겹치지 않는 우측 레일 안에 놓인다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const rail = page.locator(SLOT.SCROLLBAR_TOC_RAIL)
                await expect(rail).toBeVisible()
                expect((await readRect(rail)).width).toBe(TOC_RAIL_WIDTH_PX)
                expect((await readDocumentOverflow(page)).horizontal).toBe(0)

                const maxScrollY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
                for (const scrollY of [0, Math.round(maxScrollY / 2), maxScrollY]) {
                    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), scrollY)
                    const railRect = await readRect(rail)
                    const visiblePlacements = (await readTocItemPlacements(page)).filter(
                        (placement) => placement.bottom > 0 && placement.top < viewport.height,
                    )
                    expect(visiblePlacements.length).toBeGreaterThan(0)

                    for (const placement of visiblePlacements) {
                        expect(placement.underlyingSlot).toBe(TOC_RAIL_SLOT)
                        expect(placement.left).toBeGreaterThanOrEqual(railRect.left)
                        expect(placement.right).toBeLessThanOrEqual(railRect.right)
                        expect(placement.top).toBeGreaterThanOrEqual(railRect.top)
                        expect(placement.bottom).toBeLessThanOrEqual(railRect.bottom)
                    }
                }
            })
        })
    }

    for (const viewport of BELOW_LG_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('lg 미만 뷰포트에서는 인디케이터와 레일을 숨긴다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const headingCount = (await readArticleHeadings(page)).length
                const tocItems = page.locator(TOC_ITEM_SELECTOR)
                expect(headingCount).toBeGreaterThan(1)

                await expect(tocItems).toHaveCount(headingCount)
                for (const index of Array.from({ length: headingCount }, (_, itemIndex) => itemIndex)) {
                    await expect(tocItems.nth(index)).toBeHidden()
                }
                await expect(page.locator(SLOT.SCROLLBAR_TOC_RAIL)).toHaveCount(1)
                await expect(page.locator(SLOT.SCROLLBAR_TOC_RAIL)).toBeHidden()
            })
        })
    }
})

test.describe('ScrollbarToc 현재 위치 표시', () => {
    for (const viewport of LG_UP_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('기준선을 지난 마지막 헤딩만 활성으로 표시하고 첫 헤딩 이전에는 활성 항목이 없다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await appendTrailingScrollRoom(page)
                const targets = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targets)
                await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)

                await expectActiveTocItem(page, NO_ACTIVE_INDEX)
                for (const [index, target] of targets.entries()) {
                    expect(target.scrollY - 1).toBeGreaterThan(index === 0 ? 0 : targets[index - 1].scrollY)

                    await scrollWindowTo(page, target.scrollY - 1)
                    await expectActiveTocItem(page, index - 1)
                    await scrollWindowTo(page, target.scrollY)
                    await expectActiveTocItem(page, index)
                }

                await scrollWindowTo(page, 0)
                await expectActiveTocItem(page, NO_ACTIVE_INDEX)
            })

            test('항목을 클릭해 이동하면 그 항목이 활성이 된다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await appendTrailingScrollRoom(page)
                const themeBarRect = await readRect(page.locator(SLOT.THEME_BAR))
                const targets = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targets)
                await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)

                for (const [index, target] of targets.entries()) {
                    await expectTocClickScrollsFromTop(page, target, themeBarRect.bottom)
                    await expectActiveTocItem(page, index)
                }
            })

            test('문서 크기 변화나 창 resize 로 인디케이터를 다시 그려도 활성 항목을 유지한다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await appendTrailingScrollRoom(page)
                await page.evaluate(() => {
                    document.documentElement.style.overflowAnchor = 'none'
                    document.body.style.overflowAnchor = 'none'
                })
                const targets = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targets)
                expect(targets.length).toBeGreaterThan(RERENDER_ACTIVE_INDEX + 1)
                const scrollY = Math.floor((targets[RERENDER_ACTIVE_INDEX].scrollY + targets[RERENDER_ACTIVE_INDEX + 1].scrollY) / 2)

                await scrollWindowTo(page, scrollY)
                await expectActiveTocItem(page, RERENDER_ACTIVE_INDEX)

                await markTocItemsReplaced(page)
                await page.getByRole('switch', { name: SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME }).evaluate((element) => {
                    if (element instanceof HTMLElement) {
                        element.click()
                    }
                })
                await expectTocItemsReplaced(page, targets.length)
                const targetsAfterResize = await readHeadingScrollTargets(page)
                expect(targetsAfterResize[RERENDER_ACTIVE_INDEX].offsetTop).toBeLessThan(targets[RERENDER_ACTIVE_INDEX].offsetTop)
                expect(findExpectedActiveIndex(targetsAfterResize, scrollY)).toBe(RERENDER_ACTIVE_INDEX)
                expect((await readWindowScroll(page)).scrollY).toBe(scrollY)
                await expectActiveTocItem(page, RERENDER_ACTIVE_INDEX)

                await markTocItemsReplaced(page)
                await page.evaluate(() => window.dispatchEvent(new Event('resize')))
                await expectTocItemsReplaced(page, targets.length)
                expect((await readWindowScroll(page)).scrollY).toBe(scrollY)
                await expectActiveTocItem(page, RERENDER_ACTIVE_INDEX)
            })

            test('스크롤로 활성 항목이 바뀌는 동안 ScrollbarToc 는 다시 렌더링되지 않는다', async ({ page }) => {
                await installReactRenderCounter(page, SCROLLBAR_TOC_PROP_KEYS)
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const initialStats = await readReactRenderStats(page)
                expect(initialStats.injectedRendererCount).toBeGreaterThan(0)
                expect(initialStats.trackedRenderCount).toBeGreaterThan(0)
                await appendTrailingScrollRoom(page)
                const targets = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targets)
                const renderCountBeforeScroll = (await readReactRenderStats(page)).trackedRenderCount

                for (const [index, target] of targets.entries()) {
                    await scrollWindowTo(page, target.scrollY)
                    await expectActiveTocItem(page, index)
                }
                await scrollWindowTo(page, 0)
                await expectActiveTocItem(page, NO_ACTIVE_INDEX)
                expect((await readReactRenderStats(page)).trackedRenderCount).toBe(renderCountBeforeScroll)

                await page.getByRole('tab', { name: EDITOR_TAB_NAME }).click()
                await page.getByRole('tab', { name: READER_TAB_NAME }).click()
                await expect.poll(async () => (await readReactRenderStats(page)).trackedRenderCount).toBeGreaterThan(renderCountBeforeScroll)
            })
        })
    }

    for (const viewport of LG_UP_VIEWPORTS) {
        test.describe(`${viewport.id} 빈 블록 없는 실제 문서`, () => {
            applyViewport(viewport)

            test('최대 스크롤로 닿지 못하는 헤딩의 목표는 문서 끝이고 끝까지 스크롤하면 마지막 헤딩이 활성이다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const targets = await readHeadingScrollTargets(page)
                expect(targets.length).toBeGreaterThan(1)
                expect(countUnreachableTargets(targets)).toBeGreaterThan(0)
                await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)
                const maxScrollY = targets[0].maxScrollY
                expect(maxScrollY).toBeGreaterThan(0)

                await expectActiveTocItem(page, NO_ACTIVE_INDEX)
                for (const scrollY of [...new Set(targets.map(readClampedScrollTarget))]) {
                    await scrollWindowTo(page, scrollY - 1)
                    await expectActiveTocItem(page, findExpectedActiveIndexAtDocumentEnd(targets, scrollY - 1))
                    await scrollWindowTo(page, scrollY)
                    await expectActiveTocItem(page, findExpectedActiveIndexAtDocumentEnd(targets, scrollY))
                }

                await scrollWindowTo(page, maxScrollY)
                await expectActiveTocItem(page, targets.length - 1)
                await scrollWindowTo(page, 0)
                await expectActiveTocItem(page, NO_ACTIVE_INDEX)
            })

            test('닿지 못하는 항목을 포함해 어느 항목을 클릭해도 이동을 마치면 그 항목이 활성이 된다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const themeBarRect = await readRect(page.locator(SLOT.THEME_BAR))
                const targets = await readHeadingScrollTargets(page)
                expect(countUnreachableTargets(targets)).toBeGreaterThan(0)
                await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)

                for (const [index, target] of targets.entries()) {
                    await expectTocClickScrollsFromTop(page, target, themeBarRect.bottom)
                    await expectActiveTocItem(page, index)
                }
            })
        })
    }

    for (const viewport of [VIEWPORT.QHD, VIEWPORT.UHD]) {
        test.describe(`${viewport.id} 문서 끝 클릭 기억`, () => {
            applyViewport(viewport)

            test('닿지 못하는 항목을 클릭한 기억은 문서 끝을 벗어나면 지워지고 다시 끝에 닿으면 마지막 헤딩이 활성이다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const themeBarRect = await readRect(page.locator(SLOT.THEME_BAR))
                const targets = await readHeadingScrollTargets(page)
                expect(countUnreachableTargets(targets)).toBeGreaterThanOrEqual(MIN_PINNED_UNREACHABLE_TARGET_COUNT)
                await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)
                const pinnedIndex = targets.findIndex((target) => target.scrollY > target.maxScrollY)
                expect(pinnedIndex).toBeLessThan(targets.length - 1)
                const maxScrollY = targets[pinnedIndex].maxScrollY

                await expectTocClickScrollsFromTop(page, targets[pinnedIndex], themeBarRect.bottom)
                await expectActiveTocItem(page, pinnedIndex)
                await page.evaluate(() => window.dispatchEvent(new Event('resize')))
                await waitForLayoutFrames(page)
                await expectActiveTocItem(page, pinnedIndex)

                await scrollWindowTo(page, maxScrollY - 1)
                await expectActiveTocItem(page, findExpectedActiveIndexAtDocumentEnd(targets, maxScrollY - 1))
                await scrollWindowTo(page, maxScrollY)
                await expectActiveTocItem(page, targets.length - 1)
            })
        })
    }

    test.describe(`${VIEWPORT.DESKTOP.id} 모션`, () => {
        applyViewport(VIEWPORT.DESKTOP, { reducedMotion: 'no-preference' })

        test('활성 항목은 크기와 위치를 그대로 둔 채 감속 곡선 150ms 로 foreground 색만 바뀐다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            await appendTrailingScrollRoom(page)
            const colors = await readTokenColors(page)
            expect(colors.foreground).not.toBe(colors.mutedForeground)
            const headings = await readArticleHeadings(page)
            const targets = await readHeadingScrollTargets(page)
            expectDistinctReachableTargets(targets)
            const activeIndex = headings.findIndex((heading) => heading.level === INACTIVE_TONE_HEADING_LEVEL)
            expect(activeIndex).toBeGreaterThan(NO_ACTIVE_INDEX)

            await scrollWindowTo(page, targets[activeIndex].scrollY - 1)
            await expectActiveTocItem(page, activeIndex - 1)
            await expect.poll(async () => (await readTocItemAppearance(page, activeIndex)).backgroundColor).toBe(colors.mutedForeground)
            const inactiveAppearance = await readTocItemAppearance(page, activeIndex)
            for (const property of TOC_COLOR_TRANSITION_PROPERTIES) {
                expect(inactiveAppearance.transitions.filter((transition) => transition.property === property)).toEqual([
                    { property, duration: TOC_TRANSITION_DURATION, timingFunction: TOC_TRANSITION_TIMING_FUNCTION },
                ])
            }

            await scrollWindowTo(page, targets[activeIndex].scrollY)
            await expectActiveTocItem(page, activeIndex)
            await expect.poll(async () => (await readTocItemAppearance(page, activeIndex)).backgroundColor).toBe(colors.foreground)
            expect((await readTocItemAppearance(page, activeIndex)).rect).toEqual(inactiveAppearance.rect)
        })
    })

    test.describe(`${VIEWPORT.DESKTOP.id} 동작 줄이기`, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('prefers-reduced-motion 에서는 활성 색이 즉시 바뀌고 펼친 라벨에서도 활성 항목만 foreground 글자색이다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            await appendTrailingScrollRoom(page)
            const colors = await readTokenColors(page)
            const headings = await readArticleHeadings(page)
            const targets = await readHeadingScrollTargets(page)
            expectDistinctReachableTargets(targets)
            const activeIndex = headings.findIndex((heading) => heading.level === INACTIVE_TONE_HEADING_LEVEL)
            expect(activeIndex).toBeGreaterThan(NO_ACTIVE_INDEX)
            expect(headings.length).toBeGreaterThan(2)

            await scrollWindowTo(page, targets[activeIndex].scrollY - 1)
            await expectActiveTocItem(page, activeIndex - 1)
            const inactiveAppearance = await readTocItemAppearance(page, activeIndex)
            expect(inactiveAppearance.backgroundColor).toBe(colors.mutedForeground)
            for (const property of TOC_COLOR_TRANSITION_PROPERTIES) {
                expect(inactiveAppearance.transitions.filter((transition) => transition.property === property)).toEqual([
                    { property, duration: REDUCED_MOTION_TRANSITION_DURATION, timingFunction: TOC_TRANSITION_TIMING_FUNCTION },
                ])
            }

            await scrollWindowTo(page, targets[activeIndex].scrollY)
            await expectActiveTocItem(page, activeIndex)
            const activeAppearance = await readTocItemAppearance(page, activeIndex)
            expect(activeAppearance.backgroundColor).toBe(colors.foreground)
            expect(activeAppearance.rect).toEqual(inactiveAppearance.rect)

            const hoveredIndex = activeIndex === 0 ? 1 : 0
            await page.locator(TOC_ITEM_SELECTOR).nth(hoveredIndex).hover()
            await expect(page.locator(TOC_ITEM_SELECTOR).nth(activeIndex)).toHaveCSS('width', TOC_EXPANDED_WIDTH_PX)
            for (const index of headings.keys()) {
                const appearance = await readTocItemAppearance(page, index)
                expect(appearance.rect.width).toBe(Number.parseFloat(TOC_EXPANDED_WIDTH_PX))
                expect(appearance.rect.height).toBe(Number.parseFloat(TOC_EXPANDED_HEIGHT_PX))
                if (index !== hoveredIndex) {
                    expect(appearance.color).toBe(index === activeIndex ? colors.foreground : colors.mutedForeground)
                }
            }
        })
    })
})

const readTocItemRects = (page: Page) =>
    page.locator(TOC_ITEM_SELECTOR).evaluateAll((items) =>
        items.map((item) => {
            const rect = item.getBoundingClientRect()

            return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }
        }),
    )

test.describe('ScrollbarToc 입력 방식과 방향', () => {
    test.describe(`${VIEWPORT.DESKTOP.id} 굵은 포인터`, () => {
        applyViewport(VIEWPORT.DESKTOP, { hasTouch: true, isMobile: true })

        test('lg 이상이어도 굵은 포인터 기기에서는 인디케이터를 DOM 에 둔 채 숨긴다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            expect(await page.evaluate((query) => window.matchMedia(query).matches, COARSE_POINTER_QUERY)).toBe(true)
            expect(await page.evaluate(() => window.innerWidth)).toBe(VIEWPORT.DESKTOP.width)
            const headingCount = (await readArticleHeadings(page)).length
            const tocItems = page.locator(TOC_ITEM_SELECTOR)
            expect(headingCount).toBeGreaterThan(1)

            await expect(tocItems).toHaveCount(headingCount)
            for (const index of Array.from({ length: headingCount }, (_, itemIndex) => itemIndex)) {
                await expect(tocItems.nth(index)).toBeHidden()
            }
        })
    })

    test.describe(`${VIEWPORT.DESKTOP.id} 키보드`, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('키보드 포커스가 항목에 오면 모든 라벨이 펼쳐지고 포커스 항목은 바깥 아웃라인 없이 테두리 색 한 줄로 표시된다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const tocItems = page.locator(TOC_ITEM_SELECTOR)
            const itemCount = (await readArticleHeadings(page)).length
            expect(itemCount).toBeGreaterThan(1)
            await expect(tocItems).toHaveCount(itemCount)
            const [ringColor, idleBorderColor] = await Promise.all([readTokenColor(page, FOCUS_RING_TOKEN), readTokenColor(page, IDLE_BORDER_TOKEN)])
            expect(ringColor).not.toBe(idleBorderColor)

            await page.keyboard.press('Tab')
            await tocItems.first().focus()
            expect(await tocItems.first().evaluate((item) => item.matches(':focus-visible'))).toBe(true)

            for (const index of Array.from({ length: itemCount }, (_, itemIndex) => itemIndex)) {
                await expect(tocItems.nth(index)).toHaveCSS('width', TOC_EXPANDED_WIDTH_PX)
                await expect(tocItems.nth(index)).toHaveCSS('height', TOC_EXPANDED_HEIGHT_PX)
            }
            await expect(tocItems.first()).toHaveCSS('outline-style', OUTLINE_NONE)
            await expect(tocItems.first()).toHaveCSS('border-top-color', ringColor)
            await expect(tocItems.nth(1)).toHaveCSS('border-top-color', idleBorderColor)
        })

        test('키보드 포커스가 항목에 있는 채 인디케이터를 다시 그려도 같은 헤딩의 새 항목에 포커스가 남고 라벨이 펼쳐진 채다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const tocItems = page.locator(TOC_ITEM_SELECTOR)
            const headings = await readArticleHeadings(page)
            expect(headings.length).toBeGreaterThan(FOCUS_RESTORE_ITEM_INDEX)
            await expect(tocItems).toHaveCount(headings.length)
            await page.keyboard.press('Tab')
            await tocItems.nth(FOCUS_RESTORE_ITEM_INDEX).focus()
            await markTocItemsReplaced(page)

            await page.evaluate(() => window.dispatchEvent(new Event('resize')))

            await expectTocItemsReplaced(page, headings.length)
            const focusedItem = await page.evaluate((selector) => {
                const activeElement = document.activeElement

                return {
                    isTocItem: activeElement instanceof HTMLElement && activeElement.matches(selector),
                    label: activeElement?.textContent ?? null,
                    isFocusVisible: activeElement instanceof HTMLElement && activeElement.matches(':focus-visible'),
                }
            }, TOC_ITEM_SELECTOR)
            expect(focusedItem).toEqual({ isTocItem: true, label: headings[FOCUS_RESTORE_ITEM_INDEX]?.text ?? null, isFocusVisible: true })
            for (const index of Array.from({ length: headings.length }, (_, itemIndex) => itemIndex)) {
                await expect(tocItems.nth(index)).toHaveCSS('width', TOC_EXPANDED_WIDTH_PX)
            }
        })
    })

    test.describe(`${VIEWPORT.DESKTOP.id} 문서 방향`, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('오른쪽에서 왼쪽으로 쓰는 문서에서는 인디케이터를 왼쪽 가장자리에서 rightOffset 만큼 띄운다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const itemCount = (await readTocItemRects(page)).length
            expect(itemCount).toBeGreaterThan(0)

            await page.evaluate((direction) => {
                document.documentElement.dir = direction
                window.dispatchEvent(new Event('resize'))
            }, RIGHT_TO_LEFT)
            await waitForLayoutFrames(page)
            const itemRects = await readTocItemRects(page)

            expect(itemRects.length).toBe(itemCount)
            expect(itemRects.filter((rect) => rect.left !== DEFAULT_RIGHT_OFFSET_PX)).toEqual([])
            expect(itemRects.filter((rect) => rect.right > DEFAULT_RIGHT_OFFSET_PX + MAX_COLLAPSED_WIDTH_PX)).toEqual([])
        })
    })
})

test.describe('ScrollbarToc 이동과 헤딩 수집', () => {
    test.describe(`${VIEWPORT.DESKTOP.id} 이동`, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('동작 줄이기 설정에서는 항목을 누른 같은 작업 안에서 목표 위치로 이동한다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            await appendTrailingScrollRoom(page)
            const targets = await readHeadingScrollTargets(page)
            expectDistinctReachableTargets(targets)
            await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)

            for (const [index, target] of targets.entries()) {
                await scrollWindowTo(page, 0)
                const scrollYAfterClick = await page
                    .locator(TOC_ITEM_SELECTOR)
                    .nth(index)
                    .evaluate((item) => {
                        if (item instanceof HTMLElement) {
                            item.click()
                        }

                        return window.scrollY
                    })
                expect(scrollYAfterClick).toBe(readClampedScrollTarget(target))
            }
        })

        test('인디케이터 클릭은 document 의 버블 단계 클릭 리스너에도 전달된다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            await page.evaluate((key) => {
                Reflect.set(window, key, 0)
                document.addEventListener('click', () => Reflect.set(window, key, Number(Reflect.get(window, key)) + 1))
            }, BUBBLED_CLICK_COUNT_KEY)

            await page.locator(TOC_ITEM_SELECTOR).first().click()

            expect(await page.evaluate((key) => Reflect.get(window, key), BUBBLED_CLICK_COUNT_KEY)).toBe(1)
        })

        test('제목이 같은 헤딩이 문서 순서와 화면 순서가 달라도 각 항목은 화면에서 같은 자리의 헤딩으로 이동한다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const headingCount = (await readArticleHeadings(page)).length
            await page.locator(ARTICLE_SELECTOR).evaluate(
                (article, { text, count, sectionHeight }) => {
                    const reversedStack = document.createElement('div')
                    reversedStack.style.display = 'flex'
                    reversedStack.style.flexDirection = 'column-reverse'
                    reversedStack.append(
                        ...Array.from({ length: count }, () => {
                            const section = document.createElement('section')
                            const heading = document.createElement('h2')
                            heading.textContent = text
                            section.style.height = `${sectionHeight}px`
                            section.append(heading)

                            return section
                        }),
                    )
                    article.append(reversedStack)
                },
                { text: DUPLICATE_HEADING_TEXT, count: DUPLICATE_HEADING_COUNT, sectionHeight: DUPLICATE_SECTION_HEIGHT_PX },
            )
            await appendTrailingScrollRoom(page)
            await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(headingCount + DUPLICATE_HEADING_COUNT)
            const duplicateTargets = (await readHeadingScrollTargets(page))
                .filter((target) => target.text === DUPLICATE_HEADING_TEXT)
                .sort((upper, lower) => upper.offsetTop - lower.offsetTop)
            expectDistinctReachableTargets(duplicateTargets)
            const duplicateItems = page.locator(TOC_ITEM_SELECTOR).getByText(DUPLICATE_HEADING_TEXT, { exact: true })
            await expect(duplicateItems).toHaveCount(DUPLICATE_HEADING_COUNT)

            for (const [index, target] of duplicateTargets.entries()) {
                await scrollWindowTo(page, 0)
                await duplicateItems.nth(index).click()
                await expect.poll(async () => (await readWindowScroll(page)).scrollY).toBe(target.scrollY)
            }
        })
    })

    test.describe(`${VIEWPORT.DESKTOP.id} 헤딩 수집`, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('숨은 헤딩과 텍스트가 없는 헤딩은 인디케이터를 만들지 않는다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const headings = await readArticleHeadings(page)
            await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(headings.length)
            await markTocItemsReplaced(page)

            await page.locator(ARTICLE_SELECTOR).evaluate((article, html) => article.insertAdjacentHTML('beforeend', html), SKIPPED_HEADINGS_HTML)

            await expectTocItemsReplaced(page, headings.length)
            expect(await page.locator(TOC_ITEM_SELECTOR).evaluateAll((items) => items.map((item) => item.textContent))).toEqual(
                headings.map((heading) => heading.text),
            )
        })

        test('containerSelector 로 찾은 본문 요소가 교체되면 새 요소의 헤딩으로 다시 그리고 새 요소의 변화를 따른다', async ({ page }) => {
            await gotoStable(page, SELECTOR_CONTAINER_DOC.path)
            const readItemLabels = () => page.locator(TOC_ITEM_SELECTOR).evaluateAll((items) => items.map((item) => item.textContent))
            await expect(page.locator(TOC_ITEM_SELECTOR).first()).toBeAttached()
            expect(await readItemLabels()).not.toEqual(REPLACED_CONTAINER_LABELS)

            await page.locator(SELECTOR_CONTAINER_SELECTOR).evaluate(
                (container, { labels, sectionHeight }) => {
                    const replacement = document.createElement('div')
                    replacement.setAttribute('data-slot', container.getAttribute('data-slot') ?? '')
                    replacement.append(
                        ...labels.map((label) => {
                            const section = document.createElement('section')
                            const heading = document.createElement('h2')
                            heading.textContent = label
                            section.style.height = `${sectionHeight}px`
                            section.append(heading)

                            return section
                        }),
                    )
                    container.replaceWith(replacement)
                },
                { labels: REPLACED_CONTAINER_LABELS, sectionHeight: REPLACED_CONTAINER_SECTION_HEIGHT_PX },
            )

            await expect.poll(readItemLabels).toEqual(REPLACED_CONTAINER_LABELS)

            await page.locator(SELECTOR_CONTAINER_SELECTOR).evaluate((container, label) => {
                const heading = document.createElement('h2')
                heading.textContent = label
                container.append(heading)
            }, APPENDED_HEADING_LABEL)

            await expect.poll(readItemLabels).toEqual([...REPLACED_CONTAINER_LABELS, APPENDED_HEADING_LABEL])
        })
    })
})

const appendLongDocumentSections = (page: Page) =>
    page.locator(ARTICLE_SELECTOR).evaluate(
        (article, { count, sectionHeight }) => {
            article.append(
                ...Array.from({ length: count }, (_, index) => {
                    const section = document.createElement('section')
                    const heading = document.createElement('h2')
                    heading.textContent = `긴 문서 절 ${index + 1}`
                    section.style.height = `${sectionHeight}px`
                    section.append(heading)

                    return section
                }),
            )
        },
        { count: LONG_DOCUMENT_HEADING_COUNT, sectionHeight: LONG_DOCUMENT_SECTION_HEIGHT_PX },
    )

const readTocIndicatorRanges = (page: Page) =>
    page.locator(TOC_ITEM_SELECTOR).evaluateAll(
        (items, { countAttribute, labelOffsetProperty, markerHeight, labelHeight }) =>
            items.reduce<{ label: string; start: number; count: number; end: number; hasCountAttribute: boolean; isLabelOverMarker: boolean }[]>(
                (ranges, item) => {
                    const start = ranges.at(-1)?.end ?? 0
                    const count = Number(item.getAttribute(countAttribute) ?? 1)
                    const labelOffset = item instanceof HTMLElement ? Number.parseFloat(item.style.getPropertyValue(labelOffsetProperty)) : Number.NaN

                    return [
                        ...ranges,
                        {
                            label: item.textContent ?? '',
                            start,
                            count,
                            end: start + count,
                            hasCountAttribute: item.hasAttribute(countAttribute),
                            isLabelOverMarker: labelOffset <= 0 && labelOffset >= markerHeight - labelHeight,
                        },
                    ]
                },
                [],
            ),
        {
            countAttribute: TOC_HEADING_COUNT_ATTRIBUTE,
            labelOffsetProperty: TOC_LABEL_OFFSET_PROPERTY,
            markerHeight: TOC_COLLAPSED_HEIGHT,
            labelHeight: TOC_EXPANDED_HEIGHT,
        },
    )

const readTocItemBoxes = (page: Page) =>
    page.locator(TOC_ITEM_SELECTOR).evaluateAll((items) =>
        items.map((item) => {
            const rect = item.getBoundingClientRect()

            return {
                top: rect.top,
                bottom: rect.bottom,
                isTopmostAtCenter: document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2) === item,
            }
        }),
    )

const appendLongDocumentAndWaitForFolding = async (page: Page) => {
    await appendLongDocumentSections(page)
    const headings = await readArticleHeadings(page)
    await expect.poll(async () => (await readTocIndicatorRanges(page)).at(-1)?.end).toBe(headings.length)
    await waitForLayoutFrames(page)

    return headings
}

test.describe('ScrollbarToc 넘침 포개기', () => {
    test.describe(`${VIEWPORT.DESKTOP.id} 긴 문서`, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('트랙에 다 들어가지 않는 긴 문서에서는 이웃 인디케이터를 포개어 모든 인디케이터가 트랙 안에서 겹치지 않고 누를 수 있다', async ({
            page,
        }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const initialHeadingCount = (await readArticleHeadings(page)).length
            const headings = await appendLongDocumentAndWaitForFolding(page)
            expect(headings.length).toBe(initialHeadingCount + LONG_DOCUMENT_HEADING_COUNT)

            const ranges = await readTocIndicatorRanges(page)
            expect(ranges.length).toBeLessThan(headings.length)
            expect(ranges.filter((range) => range.count > 1).length).toBeGreaterThan(0)
            expect(ranges.filter((range) => range.hasCountAttribute === range.count < 2)).toEqual([])
            expect(ranges.map((range) => range.label)).toEqual(ranges.map((range) => headings[range.start]?.text))
            const trackBottom = VIEWPORT.DESKTOP.height - TOC_TRACK_INSET_PX
            const markerRects = await readTocItemRects(page)
            expect(markerRects.filter((rect) => rect.top < TOC_TRACK_TOP_PX || rect.bottom > trackBottom)).toEqual([])
            expect(
                markerRects.slice(1).filter((rect, index) => rect.top - markerRects[index].top < TOC_MARKER_PITCH_PX - THUMB_ALIGNMENT_TOLERANCE_PX),
            ).toEqual([])

            await page.locator(TOC_ITEM_SELECTOR).first().hover()
            await expect(page.locator(TOC_ITEM_SELECTOR).last()).toHaveCSS('height', TOC_EXPANDED_HEIGHT_PX)
            const boxes = await readTocItemBoxes(page)
            expect(boxes.length).toBe(ranges.length)
            expect(boxes.filter((box) => box.top < TOC_TRACK_TOP_PX - LAYOUT_UNIT_PX || box.bottom > trackBottom + LAYOUT_UNIT_PX)).toEqual([])
            expect(boxes.slice(1).filter((box, index) => box.top < boxes[index].bottom)).toEqual([])
            expect(boxes.filter((box) => !box.isTopmostAtCenter)).toEqual([])
        })

        test('포갠 인디케이터를 누르면 포갠 헤딩 중 문서에서 가장 앞선 헤딩으로 이동하고 포갠 헤딩 중 하나가 현재 위치이면 활성이다', async ({
            page,
        }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            await appendLongDocumentAndWaitForFolding(page)
            const targets = await readHeadingScrollTargets(page)
            const candidates = (await readTocIndicatorRanges(page)).flatMap((range, index) =>
                range.count > 1 && range.isLabelOverMarker && range.start > 0 && targets[range.end - 1].scrollY < targets[range.end - 1].maxScrollY
                    ? [{ range, index }]
                    : [],
            )
            expect(candidates.length).toBeGreaterThan(0)
            const { range, index } = candidates[Math.floor(candidates.length / 2)]
            const firstTarget = targets[range.start]
            expect(range.label).toBe(firstTarget.text)

            await scrollWindowTo(page, 0)
            await page.locator(TOC_ITEM_SELECTOR).nth(index).click()
            await expect.poll(async () => (await readWindowScroll(page)).scrollY).toBe(firstTarget.scrollY)
            await expectActiveTocItem(page, index)

            await scrollWindowTo(page, targets[range.end - 1].scrollY)
            await expectActiveTocItem(page, index)
            await scrollWindowTo(page, firstTarget.scrollY - 1)
            await expectActiveTocItem(page, index - 1)
        })

        test('키보드 포커스가 포갠 인디케이터에 있는 채 트랙이 짧아져 다시 포개도 그 인디케이터가 대표하던 헤딩을 품은 인디케이터에 포커스가 남는다', async ({
            page,
        }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const headings = await appendLongDocumentAndWaitForFolding(page)
            const rangesBefore = await readTocIndicatorRanges(page)
            const focusedIndex = rangesBefore.findIndex((range) => range.count > 1 && range.start > 0)
            expect(focusedIndex).toBeGreaterThan(NO_ACTIVE_INDEX)
            const focusedHeadingIndex = rangesBefore[focusedIndex].start
            await page.keyboard.press('Tab')
            await page.locator(TOC_ITEM_SELECTOR).nth(focusedIndex).focus()
            await markTocItemsReplaced(page)

            await page.setViewportSize({ width: VIEWPORT.DESKTOP.width, height: SHORTER_TRACK_VIEWPORT_HEIGHT_PX })

            await expect(page.locator(`[${REPLACED_ITEM_MARKER_ATTRIBUTE}]`)).toHaveCount(0)
            await waitForLayoutFrames(page)
            const rangesAfter = await readTocIndicatorRanges(page)
            expect(rangesAfter.at(-1)?.end).toBe(headings.length)
            expect(rangesAfter.length).toBeLessThan(rangesBefore.length)
            const containingRange = rangesAfter.find((range) => range.start <= focusedHeadingIndex && focusedHeadingIndex < range.end)
            const focusedItem = await page.evaluate((selector) => {
                const activeElement = document.activeElement

                return {
                    isTocItem: activeElement instanceof HTMLElement && activeElement.matches(selector),
                    label: activeElement?.textContent ?? null,
                    isFocusVisible: activeElement instanceof HTMLElement && activeElement.matches(':focus-visible'),
                }
            }, TOC_ITEM_SELECTOR)
            expect(focusedItem).toEqual({ isTocItem: true, label: containingRange?.label ?? null, isFocusVisible: true })
        })
    })
})

const findRailPointAwayFromItems = async (page: Page) => {
    const railRect = await readRect(page.locator(SLOT.SCROLLBAR_TOC_RAIL))
    const itemRects = await readTocItemRects(page)
    const viewportHeight = await page.evaluate(() => window.innerHeight)
    const edges = [Math.max(railRect.top, 0), ...itemRects.flatMap((rect) => [rect.top, rect.bottom]), Math.min(railRect.bottom, viewportHeight)]
    const [widestGap] = edges
        .slice(1)
        .flatMap((edge, index) => (index % 2 === 0 ? [{ top: edges[index], bottom: edge }] : []))
        .sort((left, right) => right.bottom - right.top - (left.bottom - left.top))

    return { x: railRect.left + railRect.width / 2, y: (widestGap.top + widestGap.bottom) / 2, gap: widestGap.bottom - widestGap.top }
}

const readElementSlotAt = (page: Page, point: { x: number; y: number }) =>
    page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.getAttribute('data-slot') ?? null, point)

test.describe('ScrollbarToc 레일 호버', () => {
    for (const viewport of TOC_RAIL_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('레일 위에 커서를 올리면 항목에 닿지 않아도 모든 라벨이 펼쳐지고 레일을 벗어나면 접힌다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await page.mouse.move(POINTER_REST_POSITION.x, POINTER_REST_POSITION.y)
                const tocItems = page.locator(TOC_ITEM_SELECTOR)
                const itemCount = (await readArticleHeadings(page)).length
                await expect(tocItems).toHaveCount(itemCount)
                const railPoint = await findRailPointAwayFromItems(page)
                expect(railPoint.gap).toBeGreaterThan(TOC_EXPANDED_HEIGHT * 2)
                expect(await readElementSlotAt(page, railPoint)).toBe(TOC_RAIL_SLOT)

                await page.mouse.move(railPoint.x, railPoint.y)

                for (const index of Array.from({ length: itemCount }, (_, itemIndex) => itemIndex)) {
                    await expect(tocItems.nth(index)).toHaveCSS('height', TOC_EXPANDED_HEIGHT_PX)
                    await expect(tocItems.nth(index)).toHaveCSS('width', TOC_EXPANDED_WIDTH_PX)
                }
                expect(await readElementSlotAt(page, railPoint)).toBe(TOC_RAIL_SLOT)

                await page.mouse.move(railPoint.x - CONTENT_POINTER_OFFSET_PX, railPoint.y)

                for (const index of Array.from({ length: itemCount }, (_, itemIndex) => itemIndex)) {
                    await expect(tocItems.nth(index)).toHaveCSS('height', TOC_COLLAPSED_HEIGHT_PX)
                }
            })

            test('window 스크롤바 트랙이 보이는 동안 뷰포트 줄 끝의 트랙 위에 포인터를 올려도 모든 라벨이 펼쳐진다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await page.mouse.move(POINTER_REST_POSITION.x, POINTER_REST_POSITION.y)
                const tocItems = page.locator(TOC_ITEM_SELECTOR)
                const itemCount = (await readArticleHeadings(page)).length
                await expect(tocItems).toHaveCount(itemCount)

                await page.mouse.wheel(0, SCROLLBAR_REVEAL_WHEEL_DELTA_PX)
                await expect(page.locator(WINDOW_SCROLL_TRACK_SELECTOR)).toHaveAttribute('data-visible', SCROLL_TRACK_VISIBLE_STATE)
                expect((await readWindowScroll(page)).scrollY).toBeGreaterThan(0)
                const railPoint = await findRailPointAwayFromItems(page)
                const trackPoint = { x: viewport.width - SCROLL_TRACK_POINTER_INSET_PX, y: railPoint.y }
                expect(railPoint.gap).toBeGreaterThan(TOC_EXPANDED_HEIGHT * 2)
                expect(WINDOW_SCROLLBAR_SLOTS).toContain(await readElementSlotAt(page, trackPoint))

                await page.mouse.move(trackPoint.x, trackPoint.y)

                for (const index of Array.from({ length: itemCount }, (_, itemIndex) => itemIndex)) {
                    await expect(tocItems.nth(index)).toHaveCSS('height', TOC_EXPANDED_HEIGHT_PX)
                    await expect(tocItems.nth(index)).toHaveCSS('width', TOC_EXPANDED_WIDTH_PX)
                }
                expect(WINDOW_SCROLLBAR_SLOTS).toContain(await readElementSlotAt(page, trackPoint))
            })

            test('펼친 라벨은 자기 막대를 세로 가운데에 두고 서로 겹치지 않는다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await page.mouse.move(POINTER_REST_POSITION.x, POINTER_REST_POSITION.y)
                const tocItems = page.locator(TOC_ITEM_SELECTOR)
                await expect(tocItems).toHaveCount((await readArticleHeadings(page)).length)
                const markerRects = await readTocItemRects(page)
                expect(
                    markerRects.slice(1).filter((rect, index) => rect.top - markerRects[index].top < TOC_EXPANDED_HEIGHT + TOC_ITEM_GAP_PX),
                ).toEqual([])
                const railPoint = await findRailPointAwayFromItems(page)

                await page.mouse.move(railPoint.x, railPoint.y)
                await expect(tocItems.last()).toHaveCSS('height', TOC_EXPANDED_HEIGHT_PX)
                const labelRects = await readTocItemRects(page)

                expect(labelRects.map((rect, index) => rect.top - markerRects[index].top)).toEqual(
                    markerRects.map(() => TOC_LABEL_CENTERING_OFFSET_PX),
                )
                expect(labelRects.slice(1).filter((rect, index) => rect.top < labelRects[index].bottom + TOC_ITEM_GAP_PX)).toEqual([])
            })
        })
    }
})

const readWindowScrollbar = (page: Page) =>
    page.evaluate(
        ({ trackSelector, thumbSelector }) => ({
            trackTop: document.querySelector(trackSelector)?.getBoundingClientRect().top ?? Number.NaN,
            thumbTop: document.querySelector(thumbSelector)?.getBoundingClientRect().top ?? Number.NaN,
            scrollPadding: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
        }),
        { trackSelector: WINDOW_SCROLL_TRACK_SELECTOR, thumbSelector: WINDOW_SCROLL_THUMB_SELECTOR },
    )

const readThumbAlignments = async (page: Page, scrollTargets: readonly number[]) => {
    const alignments: { index: number; markerTop: number; thumbTop: number }[] = []

    for (const [index, scrollTarget] of scrollTargets.entries()) {
        await scrollWindowTo(page, scrollTarget)
        await waitForLayoutFrames(page)
        const markerTop = (await readTocItemRects(page))[index]?.top ?? Number.NaN
        alignments.push({ index, markerTop, thumbTop: (await readWindowScrollbar(page)).thumbTop })
    }

    return alignments
}

test.describe('ScrollbarToc 스크롤바 썸 위치 정합', () => {
    for (const viewport of LG_UP_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('헤딩으로 이동하면 window 스크롤바 썸의 위쪽 끝이 그 헤딩의 막대 위쪽 끝과 같은 높이에 놓인다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await appendTrailingScrollRoom(page)
                await page.mouse.move(POINTER_REST_POSITION.x, POINTER_REST_POSITION.y)
                const targets = await readHeadingScrollTargets(page)
                expectDistinctReachableTargets(targets)
                await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)
                const scrollbar = await readWindowScrollbar(page)
                expect(scrollbar.scrollPadding).toBe(TOC_SCROLL_OFFSET_PX)
                expect(scrollbar.trackTop).toBe(TOC_SCROLL_OFFSET_PX)

                const alignments = await readThumbAlignments(
                    page,
                    targets.map((target) => target.scrollY),
                )

                expect(alignments.length).toBe(targets.length)
                expect(
                    alignments.filter((alignment) => !(Math.abs(alignment.markerTop - alignment.thumbTop) <= THUMB_ALIGNMENT_TOLERANCE_PX)),
                ).toEqual([])
            })
        })
    }

    test.describe(`${VIEWPORT.DESKTOP.id} 고정 서브 바`, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('고정 서브 바가 있는 문서에서는 window 스크롤바 트랙이 스크롤 패딩 아래에서 시작하고 막대와 썸이 같은 높이에 놓인다', async ({
            page,
        }) => {
            await gotoStable(page, SELECTOR_CONTAINER_DOC.path)
            await page.mouse.move(POINTER_REST_POSITION.x, POINTER_REST_POSITION.y)
            const scrollbar = await readWindowScrollbar(page)
            expect(scrollbar.scrollPadding).toBe(STICKY_SUB_BAR_SCROLL_PADDING_PX)
            expect(scrollbar.trackTop).toBe(STICKY_SUB_BAR_SCROLL_PADDING_PX)
            const targets = await page.locator(DOC_HEADING_SELECTOR).evaluateAll((headings, scrollOffset) => {
                const maxScrollY = document.documentElement.scrollHeight - window.innerHeight

                return headings.map((heading) => ({
                    scrollY: Math.floor(heading.getBoundingClientRect().top + window.scrollY - scrollOffset),
                    maxScrollY,
                }))
            }, STICKY_SUB_BAR_SCROLL_PADDING_PX)
            await expect(page.locator(TOC_ITEM_SELECTOR)).toHaveCount(targets.length)
            const markerRects = await readTocItemRects(page)
            expect(markerRects.filter((rect) => rect.top < STICKY_SUB_BAR_SCROLL_PADDING_PX + TOC_TRACK_INSET_PX)).toEqual([])
            const reachableTargets = targets.filter((target) => target.scrollY <= target.maxScrollY)
            expect(reachableTargets.length).toBeGreaterThan(1)

            const alignments = await readThumbAlignments(
                page,
                reachableTargets.map((target) => target.scrollY),
            )
            const offsets = alignments.map((alignment) => alignment.markerTop - alignment.thumbTop)
            const isFirstAtTarget = (index: number) => index === 0 || reachableTargets[index].scrollY !== reachableTargets[index - 1].scrollY

            expect(offsets.filter((offset, index) => isFirstAtTarget(index) && !(Math.abs(offset) <= THUMB_ALIGNMENT_TOLERANCE_PX))).toEqual([])
            expect(
                offsets.filter(
                    (offset, index) => !isFirstAtTarget(index) && !(Math.abs(offset - TOC_MARKER_PITCH_PX) <= THUMB_ALIGNMENT_TOLERANCE_PX),
                ),
            ).toEqual([])
            expect(offsets.filter((_, index) => !isFirstAtTarget(index)).length).toBeGreaterThan(0)
        })
    })
})
