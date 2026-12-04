'use client'

import { useEffect, useRef, useState, type FC, type RefObject } from 'react'
import { ArrowUp } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'

export type GoToTopProps = {
    threshold?: number
    targetRef?: RefObject<HTMLElement | null>
    isSmooth?: boolean
    className?: string
    ariaLabel?: string
}

export const GoToTop: FC<GoToTopProps> = ({ threshold = 200, targetRef, isSmooth = true, className, ariaLabel = '맨 위로 이동' }) => {
    const rafRef = useRef<number | null>(null)
    const [isVisible, setIsVisible] = useState(false)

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
            className={cn(
                'fixed right-4 bottom-4 z-40 transition-[opacity,transform] duration-150 ease-standard',
                isVisible ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-1.5 opacity-0',
                className,
            )}>
            <Button
                type='button'
                variant='outline'
                size='icon'
                aria-label={ariaLabel}
                onClick={handleScrollToTop}
                className='bg-popover text-foreground shadow-md hover:bg-muted'>
                <ArrowUp className='size-4' />
            </Button>
        </div>
    )
}
