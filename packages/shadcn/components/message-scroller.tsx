'use client'

import { useRef, type FC, type ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['messageScroller'] = { scrollToLatest: '최신 메시지로 이동' }

export type MessageScrollerProps = {
    children: ReactNode
    labels?: Partial<SharpeningLabels['messageScroller']>
    className?: string
}

export const MessageScroller: FC<MessageScrollerProps> = ({ children, labels, className }) => {
    const scrollerRef = useRef<HTMLDivElement>(null)
    const text = useLabels('messageScroller', DEFAULT_LABELS, labels)

    const handleScrollBottom = () => {
        if (!scrollerRef.current) {
            return
        }

        scrollerRef.current.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: 'smooth' })
    }

    return (
        <div data-slot='message-scroller' className={cn('relative flex min-h-0 flex-1 flex-col', className)}>
            <div ref={scrollerRef} className='flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 pb-13'>
                {children}
            </div>
            <button
                type='button'
                onClick={handleScrollBottom}
                aria-label={text.scrollToLatest}
                className={`absolute inset-e-3 bottom-3 inline-flex size-7 items-center justify-center rounded-[var(--sp-radius-control)] border border-border bg-popover text-foreground shadow-md transition-colors outline-none hover:bg-muted focus-visible:border-ring ${COARSE_POINTER_TOUCH_TARGET}`}>
                <ArrowDown className='size-3.5' />
            </button>
        </div>
    )
}
