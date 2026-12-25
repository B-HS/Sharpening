'use client'

import type { ComponentProps, FC } from 'react'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

type MessageIconCellProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size' | 'asChild'> & {
    label: string
}

export const MessageIconCell: FC<MessageIconCellProps> = ({ label, className, ...props }) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <Button
                type='button'
                variant='ghost'
                size='bar-icon'
                aria-label={label}
                className={cn('border-s border-border aria-disabled:pointer-events-none aria-disabled:*:opacity-40', className)}
                {...props}
            />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
    </Tooltip>
)
