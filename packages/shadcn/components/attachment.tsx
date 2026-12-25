'use client'

import { FileText, Paperclip, X } from 'lucide-react'
import type { FC } from 'react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import { formatLabel, type SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['attachment'] = { remove: '{name} 제거' }

export type AttachmentProps = {
    name: string
    sizeLabel?: string
    mime?: string
    onRemove?: () => void
    labels?: Partial<SharpeningLabels['attachment']>
    className?: string
}

export const Attachment: FC<AttachmentProps> = ({ name, sizeLabel, mime, onRemove, labels, className }) => {
    const text = useLabels('attachment', DEFAULT_LABELS, labels)

    return (
        <div
            data-slot='attachment'
            className={cn(
                'inline-flex h-7 max-w-full items-center gap-1.5 rounded-[var(--sp-radius-control)] border border-border bg-card px-2.5 text-xs leading-none [&_svg]:block [&_svg]:shrink-0',
                className,
            )}>
            {mime?.startsWith('text/') ? (
                <FileText className='size-3.5 text-muted-foreground' />
            ) : (
                <Paperclip className='size-3.5 text-muted-foreground' />
            )}
            <span className='truncate leading-normal font-medium text-foreground'>{name}</span>
            {sizeLabel && <span className='shrink-0 font-mono text-2xs leading-none text-muted-foreground tabular-nums'>{sizeLabel}</span>}
            {onRemove && (
                <button
                    type='button'
                    onClick={onRemove}
                    aria-label={formatLabel(text.remove, { name })}
                    className={`relative -me-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-[var(--sp-radius-thumb)] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${COARSE_POINTER_TOUCH_TARGET}`}>
                    <X className='block size-3' />
                </button>
            )}
        </div>
    )
}
