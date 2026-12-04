'use client'

import { useEffect, useRef, type FC, type RefObject } from 'react'
import { calculateHeadingPositions, parseHeading, renderButtons } from 'scrollbar-toc'

const TOC_ITEM_ATTRIBUTE = 'data-bscroll-toc'
const TOC_GROUP_SLOT = 'scrollbar-toc-group'
const TOC_GROUP_Z_INDEX = 'var(--sp-z-scroll-indicator)'
const TOC_ACTIVE_ATTRIBUTE = 'data-active'
const TOC_ACTIVE_ARIA_CURRENT = 'location'
const TOC_TRACK_INSET_PX = 8

type TocEntry = {
    button: HTMLButtonElement
    heading: Element
}

const readDocumentTop = (element: Element) => element.getBoundingClientRect().top + window.scrollY

const readDocumentScrollPadding = () => {
    const scrollPadding = Number.parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop)

    return Number.isFinite(scrollPadding) ? scrollPadding : 0
}

export type ScrollbarTocProps = {
    containerSelector?: string
    containerRef?: RefObject<HTMLElement | null>
    scrollOffset?: number
    rightOffset?: number
    buttonHeight?: number
    exceptLevel?: number[]
    contentKey?: string | number
}

export const ScrollbarToc: FC<ScrollbarTocProps> = ({
    containerSelector = 'article',
    containerRef,
    scrollOffset,
    rightOffset = 8,
    buttonHeight = 22,
    exceptLevel,
    contentKey,
}) => {
    const cleanupRef = useRef<(() => void) | null>(null)
    const rafRef = useRef<number | null>(null)
    const scrollRafRef = useRef<number | null>(null)
    const tocEntriesRef = useRef<TocEntry[]>([])
    const activeButtonRef = useRef<HTMLButtonElement | null>(null)
    const pinnedHeadingRef = useRef<Element | null>(null)
    const hasReachedPinnedHeadingRef = useRef(false)
    const scrollOffsetRef = useRef(0)
    const exceptLevelKey = exceptLevel ? exceptLevel.join(',') : ''

    useEffect(() => {
        const resolveContainer = () => {
            if (containerRef?.current) {
                return containerRef.current
            }

            return document.querySelector<HTMLElement>(containerSelector)
        }

        const readMaxScrollY = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight)

        const readScrollTarget = (heading: Element, maxScrollY: number) =>
            Math.min(Math.floor(readDocumentTop(heading) - scrollOffsetRef.current), maxScrollY)

        const resolveActiveButton = () => {
            const maxScrollY = readMaxScrollY()
            const isAtDocumentEnd = window.scrollY >= maxScrollY

            if (pinnedHeadingRef.current && isAtDocumentEnd) {
                hasReachedPinnedHeadingRef.current = true
            }

            if (pinnedHeadingRef.current && !isAtDocumentEnd && hasReachedPinnedHeadingRef.current) {
                pinnedHeadingRef.current = null
                hasReachedPinnedHeadingRef.current = false
            }

            const pinnedEntry = isAtDocumentEnd ? tocEntriesRef.current.find((entry) => entry.heading === pinnedHeadingRef.current) : undefined

            if (pinnedEntry && readScrollTarget(pinnedEntry.heading, maxScrollY) >= maxScrollY) {
                return pinnedEntry.button
            }

            return tocEntriesRef.current.reduce<HTMLButtonElement | null>(
                (activeButton, entry) => (readScrollTarget(entry.heading, maxScrollY) <= window.scrollY ? entry.button : activeButton),
                null,
            )
        }

        const syncActiveItem = () => {
            const nextActiveButton = resolveActiveButton()

            if (nextActiveButton === activeButtonRef.current) {
                return
            }

            activeButtonRef.current?.removeAttribute(TOC_ACTIVE_ATTRIBUTE)
            activeButtonRef.current?.removeAttribute('aria-current')
            nextActiveButton?.setAttribute(TOC_ACTIVE_ATTRIBUTE, 'true')
            nextActiveButton?.setAttribute('aria-current', TOC_ACTIVE_ARIA_CURRENT)
            activeButtonRef.current = nextActiveButton
        }

        const runScheduledActiveSync = () => {
            scrollRafRef.current = null
            syncActiveItem()
        }

        const handleScroll = () => {
            if (scrollRafRef.current !== null) {
                return
            }

            scrollRafRef.current = window.requestAnimationFrame(runScheduledActiveSync)
        }

        const mountToc = () => {
            rafRef.current = null

            if (cleanupRef.current) {
                cleanupRef.current()
                cleanupRef.current = null
            }

            const resolvedScrollOffset = scrollOffset ?? readDocumentScrollPadding()

            scrollOffsetRef.current = resolvedScrollOffset
            tocEntriesRef.current = []
            syncActiveItem()

            const target = resolveContainer()

            if (!target || readMaxScrollY() === 0) {
                return
            }

            const parsedLevels = exceptLevelKey
                ? exceptLevelKey
                      .split(',')
                      .map((entry) => Number(entry))
                      .filter((value) => Number.isFinite(value))
                : undefined

            const libraryScrollOffset = -resolvedScrollOffset
            const trackTop = resolvedScrollOffset + TOC_TRACK_INSET_PX
            const positions = calculateHeadingPositions(parseHeading(target, parsedLevels), libraryScrollOffset).map((position) => ({
                ...position,
                fixedTop: Math.max(trackTop, position.fixedTop),
            }))
            const groups = renderButtons(positions, { scrollOffset: libraryScrollOffset, rightOffset, buttonHeight })
            const assignedPositionIndexes = new Set<number>()
            const buttonByPositionIndex = new Map<number, HTMLButtonElement>()
            const headingByButton = new Map<HTMLButtonElement, Element>()

            const handleItemClickCapture = (event: MouseEvent) => {
                const button = event.target instanceof Element ? event.target.closest('button') : null
                const heading = button ? headingByButton.get(button) : undefined

                if (!heading) {
                    return
                }

                event.stopPropagation()
                const maxScrollY = readMaxScrollY()
                const scrollTarget = readScrollTarget(heading, maxScrollY)

                pinnedHeadingRef.current = scrollTarget >= maxScrollY ? heading : null
                hasReachedPinnedHeadingRef.current = false
                window.scrollTo({ top: scrollTarget, behavior: 'smooth' })
                handleScroll()
            }

            groups.forEach((group) => {
                group.removeAttribute(TOC_ITEM_ATTRIBUTE)
                group.dataset.slot = TOC_GROUP_SLOT
                group.style.zIndex = TOC_GROUP_Z_INDEX
                group.addEventListener('click', handleItemClickCapture, { capture: true })

                group.querySelectorAll('button').forEach((button) => {
                    const positionIndex = positions.findIndex(
                        (position, index) => !assignedPositionIndexes.has(index) && (position.element.textContent ?? '') === button.textContent,
                    )
                    const heading = positions[positionIndex]?.element

                    button.type = 'button'
                    button.setAttribute(TOC_ITEM_ATTRIBUTE, 'true')

                    if (heading) {
                        assignedPositionIndexes.add(positionIndex)
                        buttonByPositionIndex.set(positionIndex, button)
                        headingByButton.set(button, heading)
                        button.dataset.headingLevel = heading.tagName.slice(1)
                    }
                })

                document.body.appendChild(group)
            })

            tocEntriesRef.current = positions.flatMap((position, index) => {
                const button = buttonByPositionIndex.get(index)

                return button ? [{ button, heading: position.element }] : []
            })
            syncActiveItem()

            cleanupRef.current = () => {
                groups.forEach((group) => group.remove())
            }
        }

        const scheduleMount = () => {
            if (rafRef.current !== null) {
                window.cancelAnimationFrame(rafRef.current)
            }

            rafRef.current = window.requestAnimationFrame(mountToc)
        }

        scheduleMount()

        const container = resolveContainer()
        const resizeObserver =
            typeof ResizeObserver !== 'undefined' && container
                ? new ResizeObserver(() => {
                      scheduleMount()
                  })
                : null

        if (resizeObserver && container) {
            resizeObserver.observe(container)
            resizeObserver.observe(document.documentElement)
            resizeObserver.observe(document.body)
        }

        const mutationObserver =
            typeof MutationObserver !== 'undefined' && container
                ? new MutationObserver(() => {
                      scheduleMount()
                  })
                : null

        if (mutationObserver && container) {
            mutationObserver.observe(container, { childList: true, subtree: true, characterData: true })
        }

        window.addEventListener('resize', scheduleMount, { passive: true })
        window.addEventListener('scroll', handleScroll, { passive: true })

        return () => {
            window.removeEventListener('resize', scheduleMount)
            window.removeEventListener('scroll', handleScroll)
            resizeObserver?.disconnect()
            mutationObserver?.disconnect()

            if (rafRef.current !== null) {
                window.cancelAnimationFrame(rafRef.current)
                rafRef.current = null
            }

            if (scrollRafRef.current !== null) {
                window.cancelAnimationFrame(scrollRafRef.current)
                scrollRafRef.current = null
            }

            if (cleanupRef.current) {
                cleanupRef.current()
                cleanupRef.current = null
            }

            tocEntriesRef.current = []
            activeButtonRef.current = null
            pinnedHeadingRef.current = null
            hasReachedPinnedHeadingRef.current = false
        }
    }, [containerSelector, containerRef, scrollOffset, rightOffset, buttonHeight, exceptLevelKey, contentKey])

    return null
}
