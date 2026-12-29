'use client'

import type { ComponentProps, FC } from 'react'
import { cn } from '@shared/lib/cn'

const TRAILING_LINE_FILLER = '\u200b'

type MemoTextFieldProps = Omit<ComponentProps<'textarea'>, 'value' | 'rows'> & {
    value: string
}

export const MemoTextField: FC<MemoTextFieldProps> = ({ value, className, ...props }) => (
    <div data-slot='memo-text-field' className={cn('grid min-w-0 flex-1 *:[grid-area:1/1]', className)}>
        <span aria-hidden='true' className='invisible min-w-0 wrap-break-word whitespace-pre-wrap'>
            {value}
            {TRAILING_LINE_FILLER}
        </span>
        <textarea
            rows={1}
            value={value}
            spellCheck={false}
            className='block size-full min-w-0 resize-none overflow-hidden bg-transparent p-0 text-inherit outline-none placeholder:text-muted-foreground'
            {...props}
        />
    </div>
)
