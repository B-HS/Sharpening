'use client'

import {
    useEffect,
    useRef,
    type FC,
    type MouseEvent as ReactMouseEvent,
    type PointerEvent as ReactPointerEvent,
    type ReactNode,
    type RefObject,
} from 'react'
import {
    computeReleaseVelocity,
    computeThumbMetrics,
    SCROLL_THUMB_MIN_SIZE_PX,
    SCROLL_TRACK_MARGIN_PX,
    shouldTranslateWheelToHorizontal,
    stepInertiaFrame,
    type PointerVelocitySample,
} from '../internal/virtual-scroll-physics'
import { cn } from '../lib/cn'

const DRAG_DEADZONE_PX = 4

export type VirtualScrollOrientation = 'vertical' | 'horizontal' | 'both'

export type VirtualScrollProps = {
    mode?: 'window' | 'container'
    orientation?: VirtualScrollOrientation
    alwaysVisible?: boolean
    isAlwaysVisible?: boolean
    hideDelayMs?: number
    enableWheelHorizontal?: boolean
    enableDragSwipe?: boolean
    friction?: number
    targetRef?: RefObject<HTMLElement | null>
    viewportClassName?: string
    className?: string
    children?: ReactNode
}

const readAxisScrollPos = (axis: 'vertical' | 'horizontal', element: HTMLElement | null) => {
    if (axis === 'vertical') {
        if (element) {
            return element.scrollTop
        }
        return window.scrollY || document.documentElement.scrollTop || 0
    }

    if (element) {
        return element.scrollLeft
    }
    return window.scrollX || document.documentElement.scrollLeft || 0
}

const readAxisViewportSpan = (axis: 'vertical' | 'horizontal', element: HTMLElement | null) => {
    if (axis === 'vertical') {
        return element ? element.clientHeight : window.innerHeight
    }

    return element ? element.clientWidth : window.innerWidth
}

const readAxisContentSpan = (axis: 'vertical' | 'horizontal', element: HTMLElement | null) => {
    if (axis === 'vertical') {
        return element ? element.scrollHeight : document.documentElement.scrollHeight
    }

    return element ? element.scrollWidth : document.documentElement.scrollWidth
}

const readHorizontalScrollRange = (element: HTMLElement) => {
    const maxScroll = Math.max(0, element.scrollWidth - element.clientWidth)

    return window.getComputedStyle(element).direction === 'rtl' ? { min: -maxScroll, max: 0 } : { min: 0, max: maxScroll }
}

export const VirtualScroll: FC<VirtualScrollProps> = ({
    mode,
    orientation = 'vertical',
    alwaysVisible,
    isAlwaysVisible,
    hideDelayMs = 1200,
    enableWheelHorizontal = true,
    enableDragSwipe = true,
    friction = 0.94,
    targetRef,
    viewportClassName,
    className,
    children,
}) => {
    const resolvedMode = mode ?? (children !== undefined ? 'container' : 'window')
    const resolvedAlwaysVisible = alwaysVisible ?? isAlwaysVisible ?? false
    const hasVertical = orientation === 'vertical' || orientation === 'both'
    const hasHorizontal = orientation === 'horizontal' || orientation === 'both'

    const internalViewportRef = useRef<HTMLDivElement>(null)
    const verticalTrackRef = useRef<HTMLDivElement>(null)
    const verticalThumbRef = useRef<HTMLDivElement>(null)
    const horizontalTrackRef = useRef<HTMLDivElement>(null)
    const horizontalThumbRef = useRef<HTMLDivElement>(null)

    const syncRafRef = useRef<number | null>(null)
    const inertiaRafRef = useRef<number | null>(null)
    const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isHoveringRef = useRef(false)
    const isThumbDraggingRef = useRef(false)

    const swipeStateRef = useRef<{
        isPointerDown: boolean
        hasMoved: boolean
        pointerId: number | null
        startClientX: number
        startClientY: number
        startScrollLeft: number
        startScrollTop: number
        samplesX: PointerVelocitySample[]
        samplesY: PointerVelocitySample[]
        suppressNextClick: boolean
    }>({
        isPointerDown: false,
        hasMoved: false,
        pointerId: null,
        startClientX: 0,
        startClientY: 0,
        startScrollLeft: 0,
        startScrollTop: 0,
        samplesX: [],
        samplesY: [],
        suppressNextClick: false,
    })

    const inertiaStateRef = useRef<{
        vx: number
        vy: number
        lastTimeMs: number
    }>({
        vx: 0,
        vy: 0,
        lastTimeMs: 0,
    })

    const thumbDragRef = useRef<{
        axis: 'vertical' | 'horizontal' | null
        pointerId: number | null
        startPointerPos: number
        startScrollPos: number
    }>({
        axis: null,
        pointerId: null,
        startPointerPos: 0,
        startScrollPos: 0,
    })

    const getScrollElement = () => {
        if (resolvedMode === 'window') {
            return null
        }

        return targetRef?.current ?? internalViewportRef.current
    }

    const cancelInertia = () => {
        if (inertiaRafRef.current !== null) {
            window.cancelAnimationFrame(inertiaRafRef.current)
            inertiaRafRef.current = null
        }

        inertiaStateRef.current.vx = 0
        inertiaStateRef.current.vy = 0
    }

    const setTracksVisible = (visible: boolean) => {
        if (verticalTrackRef.current) {
            const canScrollY = verticalTrackRef.current.dataset.scrollable === 'true'
            verticalTrackRef.current.dataset.visible = canScrollY && (resolvedAlwaysVisible || visible) ? 'true' : 'false'
        }

        if (horizontalTrackRef.current) {
            const canScrollX = horizontalTrackRef.current.dataset.scrollable === 'true'
            horizontalTrackRef.current.dataset.visible = canScrollX && (resolvedAlwaysVisible || visible) ? 'true' : 'false'
        }
    }

    const scheduleAutoHide = () => {
        if (hideTimerRef.current) {
            clearTimeout(hideTimerRef.current)
            hideTimerRef.current = null
        }

        if (resolvedAlwaysVisible || isHoveringRef.current || isThumbDraggingRef.current) {
            setTracksVisible(true)
            return
        }

        setTracksVisible(true)
        hideTimerRef.current = setTimeout(() => {
            if (!isHoveringRef.current && !isThumbDraggingRef.current) {
                setTracksVisible(false)
            }
        }, hideDelayMs)
    }

    const syncThumbsImmediate = () => {
        syncRafRef.current = null
        const element = getScrollElement()

        if (hasVertical && verticalTrackRef.current && verticalThumbRef.current) {
            if (resolvedMode === 'window') {
                const scrollPaddingTop = Number.parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop)
                verticalTrackRef.current.style.top = Number.isFinite(scrollPaddingTop) ? `${scrollPaddingTop}px` : ''
            }

            const scrollTop = element ? element.scrollTop : window.scrollY || document.documentElement.scrollTop || 0
            const viewportHeight = element ? element.clientHeight : window.innerHeight
            const contentHeight = element ? element.scrollHeight : document.documentElement.scrollHeight
            const trackHeight = Math.max(0, verticalTrackRef.current.clientHeight - SCROLL_TRACK_MARGIN_PX * 2)
            const metrics = computeThumbMetrics(scrollTop, viewportHeight, contentHeight, trackHeight, SCROLL_THUMB_MIN_SIZE_PX)

            verticalTrackRef.current.dataset.scrollable = metrics.canScroll ? 'true' : 'false'

            if (metrics.canScroll) {
                verticalThumbRef.current.style.height = `${metrics.thumbSize}px`
                verticalThumbRef.current.style.transform = `translate3d(0, ${SCROLL_TRACK_MARGIN_PX + metrics.thumbOffset}px, 0)`
            } else {
                verticalTrackRef.current.dataset.visible = 'false'
            }
        }

        if (hasHorizontal && horizontalTrackRef.current && horizontalThumbRef.current) {
            const scrollLeft = element
                ? element.scrollLeft - readHorizontalScrollRange(element).min
                : window.scrollX || document.documentElement.scrollLeft || 0
            const viewportWidth = element ? element.clientWidth : window.innerWidth
            const contentWidth = element ? element.scrollWidth : document.documentElement.scrollWidth
            const trackWidth = Math.max(0, horizontalTrackRef.current.clientWidth - SCROLL_TRACK_MARGIN_PX * 2)
            const metrics = computeThumbMetrics(scrollLeft, viewportWidth, contentWidth, trackWidth, SCROLL_THUMB_MIN_SIZE_PX)

            horizontalTrackRef.current.dataset.scrollable = metrics.canScroll ? 'true' : 'false'

            if (metrics.canScroll) {
                horizontalThumbRef.current.style.width = `${metrics.thumbSize}px`
                horizontalThumbRef.current.style.transform = `translate3d(${SCROLL_TRACK_MARGIN_PX + metrics.thumbOffset}px, 0, 0)`
            } else {
                horizontalTrackRef.current.dataset.visible = 'false'
            }
        }

        if (resolvedAlwaysVisible) {
            setTracksVisible(true)
        }
    }

    const scheduleSync = (shouldReveal: boolean) => {
        if (shouldReveal) {
            scheduleAutoHide()
        }

        if (syncRafRef.current !== null) {
            return
        }

        syncRafRef.current = window.requestAnimationFrame(syncThumbsImmediate)
    }

    const runInertiaLoop = (nowMs: number) => {
        const element = getScrollElement()

        if (!element) {
            cancelInertia()
            return
        }

        const dtMs = inertiaStateRef.current.lastTimeMs > 0 ? nowMs - inertiaStateRef.current.lastTimeMs : 16.667
        inertiaStateRef.current.lastTimeMs = nowMs

        let isStillMoving = false

        if (hasHorizontal && Math.abs(inertiaStateRef.current.vx) > 0) {
            const { min, max } = readHorizontalScrollRange(element)
            const nextX = stepInertiaFrame(element.scrollLeft, inertiaStateRef.current.vx, dtMs, min, max, friction)
            element.scrollLeft = nextX.position
            inertiaStateRef.current.vx = nextX.velocityPxPerMs
            if (!nextX.isStopped) {
                isStillMoving = true
            }
        }

        if (hasVertical && Math.abs(inertiaStateRef.current.vy) > 0) {
            const maxScrollTop = Math.max(0, element.scrollHeight - element.clientHeight)
            const nextY = stepInertiaFrame(element.scrollTop, inertiaStateRef.current.vy, dtMs, 0, maxScrollTop, friction)
            element.scrollTop = nextY.position
            inertiaStateRef.current.vy = nextY.velocityPxPerMs
            if (!nextY.isStopped) {
                isStillMoving = true
            }
        }

        syncThumbsImmediate()

        if (isStillMoving) {
            inertiaRafRef.current = window.requestAnimationFrame(runInertiaLoop)
            return
        }

        inertiaRafRef.current = null
        scheduleAutoHide()
    }

    const startInertia = (vx: number, vy: number) => {
        const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

        if (prefersReduced) {
            return
        }

        inertiaStateRef.current.vx = vx
        inertiaStateRef.current.vy = vy
        inertiaStateRef.current.lastTimeMs = performance.now()

        if (inertiaRafRef.current === null) {
            inertiaRafRef.current = window.requestAnimationFrame(runInertiaLoop)
        }
    }

    const handleViewportPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!enableDragSwipe || resolvedMode !== 'container' || !hasHorizontal) {
            return
        }

        if (event.pointerType === 'touch' || event.button !== 0) {
            return
        }

        const target = event.target as HTMLElement | null
        if (target && target.closest('input, textarea, select, [contenteditable="true"]')) {
            return
        }

        const element = getScrollElement()
        if (!element) {
            return
        }

        cancelInertia()

        const nowMs = performance.now()
        swipeStateRef.current = {
            isPointerDown: true,
            hasMoved: false,
            pointerId: event.pointerId,
            startClientX: event.clientX,
            startClientY: event.clientY,
            startScrollLeft: element.scrollLeft,
            startScrollTop: element.scrollTop,
            samplesX: [{ position: event.clientX, timeMs: nowMs }],
            samplesY: [{ position: event.clientY, timeMs: nowMs }],
            suppressNextClick: false,
        }
    }

    const handleViewportPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const swipe = swipeStateRef.current
        if (!swipe.isPointerDown) {
            return
        }

        const element = getScrollElement()
        if (!element) {
            return
        }

        const deltaX = event.clientX - swipe.startClientX
        const deltaY = event.clientY - swipe.startClientY

        if (!swipe.hasMoved) {
            if (Math.hypot(deltaX, deltaY) < DRAG_DEADZONE_PX) {
                return
            }

            swipe.hasMoved = true
            swipe.suppressNextClick = true
            event.currentTarget.setPointerCapture(event.pointerId)
            event.currentTarget.dataset.dragging = 'true'
        }

        if (hasHorizontal) {
            element.scrollLeft = swipe.startScrollLeft - deltaX
        }

        if (hasVertical && orientation === 'both') {
            element.scrollTop = swipe.startScrollTop - deltaY
        }

        const nowMs = performance.now()
        swipe.samplesX.push({ position: event.clientX, timeMs: nowMs })
        swipe.samplesY.push({ position: event.clientY, timeMs: nowMs })

        if (swipe.samplesX.length > 8) {
            swipe.samplesX.shift()
        }
        if (swipe.samplesY.length > 8) {
            swipe.samplesY.shift()
        }

        scheduleSync(true)
    }

    const handleViewportPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
        const swipe = swipeStateRef.current
        if (!swipe.isPointerDown) {
            return
        }

        swipe.isPointerDown = false
        event.currentTarget.dataset.dragging = 'false'

        if (swipe.pointerId !== null && event.currentTarget.hasPointerCapture(swipe.pointerId)) {
            event.currentTarget.releasePointerCapture(swipe.pointerId)
        }

        if (swipe.hasMoved) {
            const nowMs = performance.now()
            const pointerVx = computeReleaseVelocity(swipe.samplesX, nowMs)
            const pointerVy = orientation === 'both' ? computeReleaseVelocity(swipe.samplesY, nowMs) : 0
            startInertia(-pointerVx, -pointerVy)
        }

        swipe.pointerId = null
    }

    const handleViewportClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
        if (!swipeStateRef.current.suppressNextClick) {
            return
        }

        swipeStateRef.current.suppressNextClick = false
        event.preventDefault()
        event.stopPropagation()
    }

    const handleThumbPointerDown = (axis: 'vertical' | 'horizontal') => (event: ReactPointerEvent<HTMLDivElement>) => {
        event.preventDefault()
        event.stopPropagation()
        cancelInertia()

        const element = getScrollElement()
        const startScrollPos = readAxisScrollPos(axis, element)

        isThumbDraggingRef.current = true
        thumbDragRef.current = {
            axis,
            pointerId: event.pointerId,
            startPointerPos: axis === 'vertical' ? event.clientY : event.clientX,
            startScrollPos,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
        setTracksVisible(true)
    }

    const handleThumbPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const drag = thumbDragRef.current
        if (!drag.axis) {
            return
        }

        const element = getScrollElement()
        const isVerticalAxis = drag.axis === 'vertical'
        const trackEl = isVerticalAxis ? verticalTrackRef.current : horizontalTrackRef.current
        const thumbEl = isVerticalAxis ? verticalThumbRef.current : horizontalThumbRef.current

        if (!trackEl || !thumbEl) {
            return
        }

        const trackSpan = (isVerticalAxis ? trackEl.clientHeight : trackEl.clientWidth) - SCROLL_TRACK_MARGIN_PX * 2
        const thumbSpan = isVerticalAxis ? thumbEl.clientHeight : thumbEl.clientWidth
        const maxThumbTravel = Math.max(1, trackSpan - thumbSpan)

        const viewportSpan = readAxisViewportSpan(drag.axis, element)
        const contentSpan = readAxisContentSpan(drag.axis, element)
        const scrollRange = !isVerticalAxis && element ? readHorizontalScrollRange(element) : { min: 0, max: Math.max(0, contentSpan - viewportSpan) }
        const maxScroll = scrollRange.max - scrollRange.min

        const pointerDelta = (isVerticalAxis ? event.clientY : event.clientX) - drag.startPointerPos
        const nextScroll = Math.max(scrollRange.min, Math.min(scrollRange.max, drag.startScrollPos + (pointerDelta / maxThumbTravel) * maxScroll))

        if (isVerticalAxis) {
            if (element) {
                element.scrollTop = nextScroll
            } else {
                window.scrollTo({ top: nextScroll, behavior: 'auto' })
            }
        } else if (element) {
            element.scrollLeft = nextScroll
        } else {
            window.scrollTo({ left: nextScroll, behavior: 'auto' })
        }

        scheduleSync(true)
    }

    const handleThumbPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
        const drag = thumbDragRef.current
        if (!drag.axis) {
            return
        }

        if (drag.pointerId !== null && event.currentTarget.hasPointerCapture(drag.pointerId)) {
            event.currentTarget.releasePointerCapture(drag.pointerId)
        }

        thumbDragRef.current = { axis: null, pointerId: null, startPointerPos: 0, startScrollPos: 0 }
        isThumbDraggingRef.current = false
        scheduleAutoHide()
    }

    const handleTrackClick = (axis: 'vertical' | 'horizontal') => (event: ReactMouseEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) {
            return
        }

        cancelInertia()
        const element = getScrollElement()
        const rect = event.currentTarget.getBoundingClientRect()
        const ratio =
            axis === 'vertical'
                ? Math.max(0, Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height)))
                : Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)))

        if (axis === 'vertical') {
            const maxScroll = element
                ? Math.max(0, element.scrollHeight - element.clientHeight)
                : Math.max(0, document.documentElement.scrollHeight - window.innerHeight)

            if (element) {
                element.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' })
            } else {
                window.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' })
            }
            return
        }

        if (element) {
            const { min, max } = readHorizontalScrollRange(element)
            element.scrollTo({ left: min + ratio * (max - min), behavior: 'smooth' })
        } else {
            const maxScroll = Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
            window.scrollTo({ left: ratio * maxScroll, behavior: 'smooth' })
        }
    }

    useEffect(() => {
        const element = resolvedMode === 'window' ? null : (targetRef?.current ?? internalViewportRef.current)
        const scrollEventTarget: EventTarget = element ?? window

        const handleScroll = () => {
            scheduleSync(true)
        }

        const handleResize = () => {
            scheduleSync(false)
        }

        const handleWheel = (event: WheelEvent) => {
            if (!element || !enableWheelHorizontal || !hasHorizontal) {
                return
            }

            const { min, max } = readHorizontalScrollRange(element)
            if (!shouldTranslateWheelToHorizontal(event.deltaX, event.deltaY, element.scrollLeft - min, max - min)) {
                return
            }

            event.preventDefault()
            const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

            if (prefersReduced) {
                element.scrollLeft = Math.max(min, Math.min(max, element.scrollLeft + event.deltaY))
                scheduleSync(true)
                return
            }

            const nextVx = Math.max(-2.8, Math.min(2.8, inertiaStateRef.current.vx + event.deltaY * 0.016))
            startInertia(nextVx, inertiaStateRef.current.vy)
            scheduleSync(true)
        }

        syncThumbsImmediate()

        scrollEventTarget.addEventListener('scroll', handleScroll, { passive: true })
        window.addEventListener('resize', handleResize, { passive: true })
        element?.addEventListener('input', handleResize, { passive: true })
        element?.addEventListener('pointerenter', handleResize, { passive: true })

        if (element && enableWheelHorizontal && hasHorizontal) {
            element.addEventListener('wheel', handleWheel, { passive: false })
        }

        const resizeObserver =
            typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(() => {
                      scheduleSync(false)
                  })
                : null

        if (resizeObserver) {
            if (element) {
                resizeObserver.observe(element)
                if (element.firstElementChild) {
                    resizeObserver.observe(element.firstElementChild)
                }
            } else {
                resizeObserver.observe(document.documentElement)
                if (document.body) {
                    resizeObserver.observe(document.body)
                }
            }
        }

        return () => {
            scrollEventTarget.removeEventListener('scroll', handleScroll)
            window.removeEventListener('resize', handleResize)
            element?.removeEventListener('input', handleResize)
            element?.removeEventListener('pointerenter', handleResize)

            if (element && enableWheelHorizontal && hasHorizontal) {
                element.removeEventListener('wheel', handleWheel)
            }

            resizeObserver?.disconnect()
            cancelInertia()

            if (syncRafRef.current !== null) {
                window.cancelAnimationFrame(syncRafRef.current)
                syncRafRef.current = null
            }
        }
    })

    useEffect(
        () => () => {
            if (hideTimerRef.current) {
                clearTimeout(hideTimerRef.current)
                hideTimerRef.current = null
            }
        },
        [],
    )

    const trackNodes = (
        <>
            {hasVertical && (
                <div
                    ref={verticalTrackRef}
                    data-slot='virtual-scroll-track-y'
                    data-visible={resolvedAlwaysVisible ? 'true' : 'false'}
                    data-scrollable='false'
                    onClick={handleTrackClick('vertical')}
                    onMouseEnter={() => {
                        isHoveringRef.current = true
                        setTracksVisible(true)
                    }}
                    onMouseLeave={() => {
                        isHoveringRef.current = false
                        scheduleAutoHide()
                    }}
                    className={cn(
                        'sp-virtual-track top-0 right-0 bottom-0 w-2.5 select-none',
                        orientation === 'both' && 'bottom-2.5',
                        resolvedMode === 'window' && 'fixed top-header-mobile md:top-header',
                    )}>
                    <div
                        ref={verticalThumbRef}
                        data-slot='virtual-scroll-thumb-y'
                        onPointerDown={handleThumbPointerDown('vertical')}
                        onPointerMove={handleThumbPointerMove}
                        onPointerUp={handleThumbPointerEnd}
                        onPointerCancel={handleThumbPointerEnd}
                        className='absolute top-0 right-0.5 w-1.5 cursor-pointer rounded-[var(--sp-radius-thumb)] bg-foreground/35 transition-colors hover:bg-foreground/65'
                    />
                </div>
            )}

            {hasHorizontal && (
                <div
                    ref={horizontalTrackRef}
                    data-slot='virtual-scroll-track-x'
                    data-visible={resolvedAlwaysVisible ? 'true' : 'false'}
                    data-scrollable='false'
                    onClick={handleTrackClick('horizontal')}
                    onMouseEnter={() => {
                        isHoveringRef.current = true
                        setTracksVisible(true)
                    }}
                    onMouseLeave={() => {
                        isHoveringRef.current = false
                        scheduleAutoHide()
                    }}
                    className={cn(
                        'sp-virtual-track right-0 bottom-0 left-0 h-2.5 select-none',
                        orientation === 'both' && 'right-2.5',
                        resolvedMode === 'window' && 'fixed',
                    )}>
                    <div
                        ref={horizontalThumbRef}
                        data-slot='virtual-scroll-thumb-x'
                        onPointerDown={handleThumbPointerDown('horizontal')}
                        onPointerMove={handleThumbPointerMove}
                        onPointerUp={handleThumbPointerEnd}
                        onPointerCancel={handleThumbPointerEnd}
                        className='absolute bottom-0.5 left-0 h-1.5 cursor-pointer rounded-[var(--sp-radius-thumb)] bg-foreground/35 transition-colors hover:bg-foreground/65'
                    />
                </div>
            )}
        </>
    )

    if (resolvedMode === 'window') {
        return (
            <div data-slot='virtual-scroll' data-mode='window'>
                {trackNodes}
            </div>
        )
    }

    let overflowClass = 'overflow-y-auto overflow-x-hidden'
    if (orientation === 'horizontal') {
        overflowClass = 'overflow-x-auto overflow-y-hidden'
    } else if (orientation === 'both') {
        overflowClass = 'overflow-auto'
    }

    return (
        <div
            data-slot='virtual-scroll'
            data-mode='container'
            data-orientation={orientation}
            onMouseEnter={() => {
                isHoveringRef.current = true
                setTracksVisible(true)
            }}
            onMouseLeave={() => {
                isHoveringRef.current = false
                scheduleAutoHide()
            }}
            className={cn('relative min-w-0', className)}>
            <div
                ref={internalViewportRef}
                data-slot='virtual-scroll-viewport'
                data-dragging='false'
                onPointerDown={handleViewportPointerDown}
                onPointerMove={handleViewportPointerMove}
                onPointerUp={handleViewportPointerEnd}
                onPointerCancel={handleViewportPointerEnd}
                onClickCapture={handleViewportClickCapture}
                className={cn(
                    'min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                    overflowClass,
                    hasHorizontal && enableDragSwipe && 'cursor-grab data-[dragging=true]:cursor-grabbing data-[dragging=true]:select-none',
                    resolvedAlwaysVisible && hasHorizontal && 'pb-3',
                    resolvedAlwaysVisible && hasVertical && 'pr-3',
                    viewportClassName,
                )}>
                {children}
            </div>
            {trackNodes}
        </div>
    )
}
