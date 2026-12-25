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

/**
 * Asserts that a hairline card grid draws every line exactly once: items carry no borders of their own and their surfaces fill them,
 * neighbours sit exactly one gap apart so the grid background shows as single lines, the outer items touch the grid edges, and the
 * column spans of each row add up to the column count so no empty slot shows the line color as a block. Edges are compared after rounding to whole device pixels
 * (`deviceScaleFactor` 1), the position Chromium paints a box edge at, because fractional grid tracks leave layout remainders of 1/64px
 * that never reach the screen.
 * @param grid - grid container whose direct children are the cards
 * @param hairlinePx - expected width of the gap lines between cards
 */
export const expectHairlineGridTiling = async (grid: Locator, hairlinePx: number) => {
    const tiling = await grid.evaluate((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        const isTransparent = (color: string) => color === 'rgba(0, 0, 0, 0)' || color === 'transparent'
        const readBorders = (target: Element) => {
            const targetStyle = getComputedStyle(target)

            return [targetStyle.borderTopWidth, targetStyle.borderRightWidth, targetStyle.borderBottomWidth, targetStyle.borderLeftWidth].map(
                (width) => Number.parseFloat(width),
            )
        }
        const items = Array.from(element.children).map((item) => {
            const itemRect = item.getBoundingClientRect()
            const surface = isTransparent(getComputedStyle(item).backgroundColor) ? item.firstElementChild : item
            const surfaceRect = surface?.getBoundingClientRect()

            return {
                columnSpan: Number(/^span (\d+)$/.exec(getComputedStyle(item).gridColumnStart)?.[1] ?? 1),
                top: Math.round(itemRect.top),
                right: Math.round(itemRect.right),
                bottom: Math.round(itemRect.bottom),
                left: Math.round(itemRect.left),
                borders: [...readBorders(item), ...(surface && surface !== item ? readBorders(surface) : [])],
                surfaceGap:
                    surfaceRect === undefined || isTransparent(getComputedStyle(surface ?? item).backgroundColor)
                        ? null
                        : [
                              Math.round(surfaceRect.top) - Math.round(itemRect.top),
                              Math.round(itemRect.right) - Math.round(surfaceRect.right),
                              Math.round(itemRect.bottom) - Math.round(surfaceRect.bottom),
                              Math.round(surfaceRect.left) - Math.round(itemRect.left),
                          ],
            }
        })

        return {
            columnCount: style.gridTemplateColumns.split(' ').length,
            columnGap: Number.parseFloat(style.columnGap),
            rowGap: Number.parseFloat(style.rowGap),
            gridBorders: readBorders(element),
            bounds: { top: Math.round(rect.top), right: Math.round(rect.right), bottom: Math.round(rect.bottom), left: Math.round(rect.left) },
            items,
        }
    })
    const rows = Object.values(Object.groupBy(tiling.items, (item) => String(item.top))).flatMap((row) => (row ? [row] : []))

    expect(tiling.items.length).toBeGreaterThan(0)
    expect(tiling.gridBorders).toEqual([0, 0, 0, 0])
    expect(tiling.columnGap).toBe(hairlinePx)
    expect(tiling.rowGap).toBe(hairlinePx)

    for (const item of tiling.items) {
        expect(item.borders.filter((width) => width !== 0)).toEqual([])
        expect(item.surfaceGap).toEqual([0, 0, 0, 0])
    }

    for (const [rowIndex, row] of rows.entries()) {
        expect(row.reduce((total, item) => total + item.columnSpan, 0)).toBe(tiling.columnCount)
        expect(row[0].left).toBe(tiling.bounds.left)
        expect(row.at(-1)?.right).toBe(tiling.bounds.right)

        for (const [index, item] of row.entries()) {
            expect(item.left - (row[index - 1]?.right ?? item.left - hairlinePx)).toBe(hairlinePx)
            expect(item.top - (rows[rowIndex - 1]?.[0].bottom ?? item.top - hairlinePx)).toBe(hairlinePx)
            expect(item.bottom).toBe(row[0].bottom)
        }
    }

    expect(rows[0][0].top).toBe(tiling.bounds.top)
    expect(rows.at(-1)?.[0].bottom).toBe(tiling.bounds.bottom)
}

/**
 * Lists the places where a line wraps between two Hangul syllables of the same word, which reads as a word cut in half.
 * Only breaks right after a Hangul syllable and before a Hangul syllable or closing punctuation are reported, with no whitespace between.
 * @param locator - container whose rendered text nodes are scanned
 */
export const readHangulMidWordBreaks = (locator: Locator) =>
    locator.evaluate((root) => {
        const hangulPattern = /[가-힣]/
        const continuationPattern = /[가-힣.,)?!]/
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        const range = document.createRange()
        const breaks: string[] = []

        while (walker.nextNode()) {
            const node = walker.currentNode
            const text = node.textContent ?? ''
            const characterTops = Array.from(text, (_, index) => {
                range.setStart(node, index)
                range.setEnd(node, index + 1)
                const rect = range.getClientRects()[0]

                return rect && rect.width > 0 ? { top: rect.top, height: rect.height } : null
            })

            for (let index = 1; index < text.length; index += 1) {
                const previous = characterTops[index - 1]
                const current = characterTops[index]
                const isWordInterior = hangulPattern.test(text[index - 1]) && continuationPattern.test(text[index])

                if (previous && current && isWordInterior && current.top - previous.top > previous.height / 2) {
                    breaks.push(`${text.slice(Math.max(0, index - 6), index)} | ${text.slice(index, index + 6)}`)
                }
            }
        }

        return breaks
    })

/**
 * Checks a card matrix drawn with cell borders: every cell owns only its right and bottom hairline, and the grid hangs one hairline
 * past the right and bottom inner edges of an `overflow: hidden` parent so the outermost cell lines are clipped instead of doubling
 * the frame line.
 * @param grid - locator resolving to a single grid whose parent is the clipping frame
 * @param columnCount - expected number of grid columns
 * @param hairlinePx - expected line width and overhang in CSS pixels
 */
export const expectClippedCellGrid = async (grid: Locator, columnCount: number, hairlinePx: number) => {
    const tiling = await grid.evaluate((element) => {
        const clip = element.parentElement
        const gridRect = element.getBoundingClientRect()
        const clipRect = clip?.getBoundingClientRect()

        return {
            columnCount: getComputedStyle(element).gridTemplateColumns.split(' ').length,
            clipOverflow: clip ? getComputedStyle(clip).overflow : '',
            rightOverhang: clip && clipRect ? gridRect.right - (clipRect.right - Number.parseFloat(getComputedStyle(clip).borderRightWidth)) : null,
            bottomOverhang:
                clip && clipRect ? gridRect.bottom - (clipRect.bottom - Number.parseFloat(getComputedStyle(clip).borderBottomWidth)) : null,
            cellBorders: Array.from(element.children, (cell) => {
                const style = getComputedStyle(cell)

                return [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth].join(' ')
            }),
        }
    })

    expect(tiling.columnCount).toBe(columnCount)
    expect(tiling.clipOverflow).toBe('hidden')
    expect(tiling.rightOverhang).toBe(hairlinePx)
    expect(tiling.bottomOverhang).toBe(hairlinePx)
    expect(tiling.cellBorders.length).toBeGreaterThan(0)
    expect(new Set(tiling.cellBorders)).toEqual(new Set([`0px ${hairlinePx}px ${hairlinePx}px 0px`]))
}

/**
 * Measures, for every item of a grid, its height against the height its own content needs, and the grid height against its rows.
 * An item's content height is its vertical borders and padding plus its children and the gaps between them; when an item has a
 * transparent background its first child is measured as the card surface. A row is content sized when its height equals the largest
 * content height in that row, and the grid is content sized when it equals its rows plus row gaps. Values are compared on the 1/64px
 * layout grid that Chromium positions boxes on.
 * @param grid - locator resolving to a single CSS grid of cards
 */
export const readGridContentFit = (grid: Locator) =>
    grid.evaluate((element) => {
        const toLayoutUnit = (value: number) => Math.round(value * 64) / 64
        const readVerticalChrome = (target: Element) => {
            const style = getComputedStyle(target)

            return (
                Number.parseFloat(style.borderTopWidth) +
                Number.parseFloat(style.borderBottomWidth) +
                Number.parseFloat(style.paddingTop) +
                Number.parseFloat(style.paddingBottom)
            )
        }
        const readRowGap = (target: Element) => {
            const gap = Number.parseFloat(getComputedStyle(target).rowGap)

            return Number.isNaN(gap) ? 0 : gap
        }
        const readContentHeight = (target: Element) => {
            const children = Array.from(target.children).filter((child) => child.getBoundingClientRect().height > 0)

            return (
                readVerticalChrome(target) +
                children.reduce((total, child) => total + child.getBoundingClientRect().height, 0) +
                readRowGap(target) * Math.max(children.length - 1, 0)
            )
        }
        const isTransparent = (target: Element) => {
            const color = getComputedStyle(target).backgroundColor

            return color === 'rgba(0, 0, 0, 0)' || color === 'transparent'
        }
        const items = Array.from(element.children).map((item) => {
            const surface = isTransparent(item) && item.firstElementChild ? item.firstElementChild : item
            const surfaceChrome = surface === item ? 0 : readVerticalChrome(item)

            return {
                top: toLayoutUnit(item.getBoundingClientRect().top),
                height: toLayoutUnit(item.getBoundingClientRect().height),
                contentHeight: toLayoutUnit(readContentHeight(surface) + surfaceChrome),
            }
        })
        const rows = Object.values(Object.groupBy(items, (item) => String(item.top))).flatMap((row) => (row ? [row] : []))
        const rowGap = readRowGap(element)

        return {
            itemCount: items.length,
            rows: rows.map((row) => ({ height: row[0].height, contentHeight: Math.max(...row.map((item) => item.contentHeight)) })),
            gridHeight: toLayoutUnit(element.getBoundingClientRect().height - readVerticalChrome(element)),
            rowsHeight: toLayoutUnit(rows.reduce((total, row) => total + row[0].height, 0) + rowGap * Math.max(rows.length - 1, 0)),
        }
    })

/**
 * Asserts that a card grid is content sized: it has at least one item and one row, every row is exactly as tall as the tallest
 * card content in that row, and the grid is exactly as tall as its rows plus row gaps, so no leftover height stretches the cards.
 * @param grid - locator resolving to a single CSS grid of cards
 */
export const expectGridContentFit = async (grid: Locator) => {
    const fit = await readGridContentFit(grid)

    expect(fit.itemCount).toBeGreaterThan(0)
    expect(fit.rows.length).toBeGreaterThan(0)
    expect(fit.rows.map((row) => row.height)).toEqual(fit.rows.map((row) => row.contentHeight))
    expect(fit.gridHeight).toBe(fit.rowsHeight)
}
