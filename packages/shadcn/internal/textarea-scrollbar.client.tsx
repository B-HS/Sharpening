'use client'

import { useId, useRef, type FC } from 'react'
import { VirtualScroll } from '../components/virtual-scroll'
import { cn } from '../lib/cn'
import { OVERLAY_TRACK_CLASS_NAME } from '../internal/overlay-track'

const ANCHOR_SUPPORT_CONDITION = 'anchor-name: --sp-textarea'

/**
 * Scrollbar of the `<textarea>` that follows it. A text area cannot hold one, and an element around it would take over its place in the layout,
 * so this is a sibling that CSS anchor positioning lays over it. It comes first for the text area to stay the last child of its parent.
 * A browser without anchor positioning keeps its own scrollbar.
 */
export const TextareaScrollbar: FC = () => {
    const targetRef = useRef<HTMLTextAreaElement | null>(null)
    const anchorName = `--sp-textarea-${useId().replaceAll(/[^\w-]/g, '')}`

    const attachToTextarea = (area: HTMLDivElement | null) => {
        const textarea = area?.nextElementSibling

        if (!area || !(textarea instanceof HTMLTextAreaElement) || !CSS.supports(ANCHOR_SUPPORT_CONDITION)) {
            return
        }

        textarea.style.setProperty('anchor-name', anchorName)
        area.dataset.resizable = window.getComputedStyle(textarea).resize === 'none' ? 'false' : 'true'
        targetRef.current = textarea
    }

    return (
        <div
            ref={attachToTextarea}
            data-slot='textarea-scrollbar'
            aria-hidden='true'
            style={{ positionAnchor: anchorName }}
            className={cn(
                'group/textarea-scrollbar pointer-events-none absolute z-1 m-0 hidden border-0 p-0 supports-[anchor-name:--a]:block print:hidden',
                '[top:anchor(top)] [left:anchor(left)] [width:anchor-size(width)] [height:anchor-size(height)] [position-visibility:anchors-visible]',
                'pointer-fine:[&:has(+textarea:hover)_[data-scrollable=true]]:opacity-100 pointer-fine:[&:has(+textarea:hover)_[data-scrollable=true]>*]:pointer-events-auto',
                OVERLAY_TRACK_CLASS_NAME,
            )}>
            <VirtualScroll
                mode='container'
                targetRef={targetRef}
                enableDragSwipe={false}
                className='absolute inset-px group-data-[resizable=true]/textarea-scrollbar:bottom-4'
            />
        </div>
    )
}
