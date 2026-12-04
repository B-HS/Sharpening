import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Reads the layout rectangle of the first matched element in CSS pixels, exactly as getBoundingClientRect reports it.
 * @param locator - locator resolving to a single rendered element
 */
export const readRect = (locator: Locator) =>
    locator.evaluate((element) => {
        const rect = element.getBoundingClientRect()

        return {
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
            left: rect.left,
            width: rect.width,
            height: rect.height,
        }
    })

/**
 * Reads the right border of an element as a vertical line: its width and the x coordinate where the line starts.
 * @param locator - locator resolving to a single element that owns a right border
 */
export const readRightHairline = (locator: Locator) =>
    locator.evaluate((element) => {
        const lineWidth = Number.parseFloat(getComputedStyle(element).borderRightWidth)

        return { lineWidth, lineLeft: element.getBoundingClientRect().right - lineWidth }
    })

/**
 * Lists the element and descendants whose content is wider than their own box, which shows as text spilling over a frame or being cut off.
 * Scroll containers, intentional ellipsis truncation, inline boxes and visually hidden 1px helpers are not reported.
 * @param locator - locator resolving to a single container
 */
export const readOverflowingDescendants = (locator: Locator) =>
    locator.evaluate((root) =>
        [root, ...Array.from(root.querySelectorAll('*'))].flatMap((element) => {
            const style = getComputedStyle(element)
            const rect = element.getBoundingClientRect()
            const isScrollContainer = style.overflowX === 'auto' || style.overflowX === 'scroll'
            const isVisuallyHidden = rect.width <= 1 || rect.height <= 1
            const isMeasurable = element.clientWidth > 0 && !isScrollContainer && !isVisuallyHidden && style.textOverflow !== 'ellipsis'

            return isMeasurable && element.scrollWidth > element.clientWidth
                ? [{ slot: element.getAttribute('data-slot'), text: element.textContent, overflowPx: element.scrollWidth - element.clientWidth }]
                : []
        }),
    )

/**
 * Reads how many CSS pixels the document overflows its viewport on each axis.
 * @param page - page whose root scrolling element is measured
 */
export const readDocumentOverflow = (page: Page) =>
    page.evaluate(() => {
        const root = document.documentElement

        return {
            vertical: root.scrollHeight - root.clientHeight,
            horizontal: root.scrollWidth - root.clientWidth,
        }
    })

/**
 * Scrolls the document to its end without smooth animation and returns the resulting vertical scroll offset.
 * @param page - page whose window is scrolled
 */
export const scrollDocumentToEnd = (page: Page) =>
    page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })

        return window.scrollY
    })

/**
 * Counts the rendered text lines inside an element. Client rects of its contents start a new line when they sit lower than
 * the current line by more than half their own height, so tight line heights and small baseline shifts are both handled.
 * @param locator - locator resolving to a single element whose label is expected to stay on one line
 */
export const readTextLineCount = (locator: Locator) =>
    locator.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)

        return Array.from(range.getClientRects())
            .filter((rect) => rect.width > 0 && rect.height > 0)
            .toSorted((first, second) => first.top - second.top)
            .reduce((lines, rect) => (rect.top - lines.lineTop > rect.height / 2 ? { count: lines.count + 1, lineTop: rect.top } : lines), {
                count: 0,
                lineTop: Number.NEGATIVE_INFINITY,
            }).count
    })

/**
 * Measures the touch hit area of every matched control whose border box is at most `maxControlSizePx` on both axes.
 * Each control is scrolled to the viewport center, then pixel centers are hit-tested outward from the control center along both axes.
 * A pixel counts while `elementFromPoint` returns the control or one of its descendants, so a `::after` expansion is included and any
 * neighbour painted over the area cuts the run short. Hit testing includes both edges of a box that sits on half pixels, so a run can
 * exceed the real extent by one pixel; `expansionWidth` and `expansionHeight` report the exact used size of an absolutely positioned
 * `::after` box (0 when there is none) to pair with the runs.
 * @param locator - locator resolving to the candidate controls
 * @param options - `maxControlSizePx` selects small controls by border box, `scanLimitPx` caps the scan distance from the center
 */
export const readTouchHitAreas = (locator: Locator, options: { maxControlSizePx: number; scanLimitPx: number }) =>
    locator.evaluateAll(
        (elements, { maxControlSizePx, scanLimitPx }) =>
            elements
                .filter((element) => {
                    const rect = element.getBoundingClientRect()

                    return rect.width > 0 && rect.height > 0 && rect.width <= maxControlSizePx && rect.height <= maxControlSizePx
                })
                .map((element) => {
                    element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
                    const rect = element.getBoundingClientRect()
                    const expansionStyle = getComputedStyle(element, '::after')
                    const hasExpansion = expansionStyle.content !== 'none' && expansionStyle.position === 'absolute'
                    const centerX = Math.floor(rect.left + rect.width / 2) + 0.5
                    const centerY = Math.floor(rect.top + rect.height / 2) + 0.5
                    const isHit = (x: number, y: number) => {
                        const hit = document.elementFromPoint(x, y)

                        return hit !== null && element.contains(hit)
                    }
                    const countHitRun = (stepX: number, stepY: number) => {
                        const missIndex = Array.from({ length: scanLimitPx }, (_, index) => index + 1).findIndex(
                            (distance) => !isHit(centerX + stepX * distance, centerY + stepY * distance),
                        )

                        return missIndex === -1 ? scanLimitPx : missIndex
                    }

                    return {
                        name: element.getAttribute('aria-label') ?? element.textContent ?? '',
                        isCenterHit: isHit(centerX, centerY),
                        expansionWidth: hasExpansion ? Number.parseFloat(expansionStyle.width) : 0,
                        expansionHeight: hasExpansion ? Number.parseFloat(expansionStyle.height) : 0,
                        width: countHitRun(-1, 0) + 1 + countHitRun(1, 0),
                        height: countHitRun(0, -1) + 1 + countHitRun(0, 1),
                    }
                }),
        options,
    )

/**
 * Asserts that every measured control is hit at its center and that both its `::after` expansion and its hit runs reach the minimum touch size.
 * @param hitAreas - measurements returned by `readTouchHitAreas`
 * @param minSizePx - minimum touch target edge in CSS pixels
 */
export const expectTouchHitAreas = (hitAreas: Awaited<ReturnType<typeof readTouchHitAreas>>, minSizePx: number) => {
    for (const hitArea of hitAreas) {
        expect(hitArea.isCenterHit, hitArea.name).toBe(true)
        expect(hitArea.expansionWidth, hitArea.name).toBeGreaterThanOrEqual(minSizePx)
        expect(hitArea.expansionHeight, hitArea.name).toBeGreaterThanOrEqual(minSizePx)
        expect(hitArea.width, hitArea.name).toBeGreaterThanOrEqual(minSizePx)
        expect(hitArea.height, hitArea.name).toBeGreaterThanOrEqual(minSizePx)
    }
}

/**
 * Hit-tests every whole-pixel center inside a square centered on each matched element and counts how many of those points land on the
 * element itself or its descendants, including its `::after` touch expansion. A point covered by another element counts as foreign.
 * @param locator - elements whose surrounding square is scanned
 * @param squareSizePx - edge of the scanned square in CSS pixels, normally the minimum touch target
 */
export const readSquareHitCounts = (locator: Locator, squareSizePx: number) =>
    locator.evaluateAll(
        (elements, sizePx) =>
            elements.map((element) => {
                const rect = element.getBoundingClientRect()
                const left = rect.left + rect.width / 2 - sizePx / 2
                const top = rect.top + rect.height / 2 - sizePx / 2
                const points = Array.from({ length: sizePx * sizePx }, (_, index) => ({
                    x: left + (index % sizePx) + 0.5,
                    y: top + Math.floor(index / sizePx) + 0.5,
                }))
                const ownHitCount = points.filter((point) => {
                    const hit = document.elementFromPoint(point.x, point.y)

                    return hit !== null && element.contains(hit)
                }).length

                return { name: element.getAttribute('aria-label') ?? element.textContent ?? '', pointCount: points.length, ownHitCount }
            }),
        squareSizePx,
    )

export const FLEX_DISPLAYS: readonly string[] = ['flex', 'inline-flex']
export const CENTER_ALIGNMENT = 'center'

const BLOCK_DISPLAY = 'block'

/**
 * Asserts that every row of an open floating list has the same fixed height, is a flex row centered on the cross axis with a line
 * height equal to its font size, keeps each rendered child and icon on the row center and stays inside the surface.
 * @param surface - open surface that holds the rows
 * @param rows - locator matching the rows of the surface
 * @param rowHeightPx - expected height of every row
 */
export const expectFixedHeightRows = async (surface: Locator, rows: Locator, rowHeightPx: number) => {
    expect(await rows.count()).toBeGreaterThan(0)

    const surfaceRect = await readRect(surface)
    const rowMetrics = await rows.evaluateAll((elements) =>
        elements.map((row) => {
            const rect = row.getBoundingClientRect()
            const style = getComputedStyle(row)
            const center = rect.top + rect.height / 2

            return {
                text: row.textContent ?? '',
                height: rect.height,
                top: rect.top,
                bottom: rect.bottom,
                left: rect.left,
                right: rect.right,
                display: style.display,
                alignItems: style.alignItems,
                lineHeight: style.lineHeight,
                fontSize: style.fontSize,
                verticalOverflow: row.scrollHeight - row.clientHeight,
                childCenterOffsets: Array.from(row.children).flatMap((child) => {
                    const childRect = child.getBoundingClientRect()

                    return childRect.width > 0 && childRect.height > 0 ? [childRect.top + childRect.height / 2 - center] : []
                }),
                iconDisplays: Array.from(row.querySelectorAll('svg'), (icon) => getComputedStyle(icon).display),
            }
        }),
    )

    for (const row of rowMetrics) {
        expect(row.height, row.text).toBe(rowHeightPx)
        expect(FLEX_DISPLAYS, row.text).toContain(row.display)
        expect(row.alignItems, row.text).toBe(CENTER_ALIGNMENT)
        expect(row.lineHeight, row.text).toBe(row.fontSize)
        expect(row.verticalOverflow, row.text).toBe(0)
        expect(
            row.childCenterOffsets.filter((offset) => offset !== 0),
            row.text,
        ).toEqual([])
        expect(
            row.iconDisplays.filter((display) => display !== BLOCK_DISPLAY),
            row.text,
        ).toEqual([])
        expect(row.top).toBeGreaterThanOrEqual(surfaceRect.top)
        expect(row.bottom).toBeLessThanOrEqual(surfaceRect.bottom)
        expect(row.left).toBeGreaterThanOrEqual(surfaceRect.left)
        expect(row.right).toBeLessThanOrEqual(surfaceRect.right)
    }
}
