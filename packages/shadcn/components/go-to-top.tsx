'use client'

import { useEffect, useRef, useState, type ComponentProps, type FC, type RefObject } from 'react'
import { ArrowUp } from 'lucide-react'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Button } from './button'

const GO_TO_TOP_THRESHOLD_PX = 200
const DEFAULT_LABELS: SharpeningLabels['goToTop'] = { ariaLabel: '맨 위로 이동' }

export type GoToTopProps = {
    threshold?: number
    targetRef?: RefObject<HTMLElement | null>
    isSmooth?: boolean
    className?: string
    ariaLabel?: string
}

export const GoToTop: FC<GoToTopProps> = ({ threshold = GO_TO_TOP_THRESHOLD_PX, targetRef, isSmooth = true, className, ariaLabel }) => {
    const rafRef = useRef<number | null>(null)
    const [isVisible, setIsVisible] = useState(false)
    const text = useLabels('goToTop', DEFAULT_LABELS, { ariaLabel })

    const handleScrollToTop = () => {
        const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const behavior: ScrollBehavior = isSmooth && !prefersReduced ? 'smooth' : 'auto'
        const targetElement = targetRef?.current

        if (targetElement) {
            targetElement.scrollTo({ top: 0, behavior })
            return
        }

        window.scrollTo({ top: 0, behavior })
    }

    useEffect(() => {
        const targetElement = targetRef?.current

        const readScrollTop = () => {
            if (targetElement) {
                return targetElement.scrollTop
            }

            return window.scrollY || document.documentElement.scrollTop || 0
        }

        const updateVisibility = () => {
            rafRef.current = null
            setIsVisible(readScrollTop() > threshold)
        }

        const scheduleUpdate = () => {
            if (rafRef.current !== null) {
                return
            }

            rafRef.current = window.requestAnimationFrame(updateVisibility)
        }

        updateVisibility()
        const eventTarget: EventTarget = targetElement ?? window
        eventTarget.addEventListener('scroll', scheduleUpdate, { passive: true })

        return () => {
            eventTarget.removeEventListener('scroll', scheduleUpdate)
            if (rafRef.current !== null) {
                window.cancelAnimationFrame(rafRef.current)
                rafRef.current = null
            }
        }
    }, [threshold, targetRef])

    return (
        <div
            data-slot='go-to-top'
            data-visible={isVisible}
            inert={!isVisible}
            className={cn(
                'fixed right-4 bottom-4 z-40 transition-[opacity,transform] duration-150 ease-standard',
                isVisible ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-1.5 opacity-0',
                className,
            )}>
            <Button
                type='button'
                variant='outline'
                size='icon'
                aria-label={text.ariaLabel}
                onClick={handleScrollToTop}
                className='bg-popover text-foreground shadow-md hover:bg-muted'>
                <ArrowUp className='size-4' />
            </Button>
        </div>
    )
}

export type GoToTopRailProps = ComponentProps<'div'> & {
    threshold?: number
}

/**
 * Reserves the band the window-level `GoToTop` button rests on at the end of the document, so the last content is never covered.
 * Renders nothing while the document cannot scroll past `threshold`, because the button never appears there.
 */
export const GoToTopRail: FC<GoToTopRailProps> = ({ threshold = GO_TO_TOP_THRESHOLD_PX, className, ...props }) => {
    const railRef = useRef<HTMLDivElement>(null)
    const [isReserved, setIsReserved] = useState(false)

    useEffect(() => {
        const syncReservation = () => {
            const railHeight = railRef.current?.offsetHeight ?? 0
            const scrollableDistance = document.documentElement.scrollHeight - window.innerHeight - railHeight

            setIsReserved(scrollableDistance > threshold)
        }

        syncReservation()
        const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncReservation) : null

        resizeObserver?.observe(document.body)
        window.addEventListener('resize', syncReservation, { passive: true })

        return () => {
            resizeObserver?.disconnect()
            window.removeEventListener('resize', syncReservation)
        }
    }, [threshold])

    if (!isReserved) {
        return null
    }

    return (
        <div
            ref={railRef}
            aria-hidden='true'
            data-slot='go-to-top-rail'
            className={cn('h-15 shrink-0 border-t border-border bg-sidebar', className)}
            {...props}
        />
    )
}
