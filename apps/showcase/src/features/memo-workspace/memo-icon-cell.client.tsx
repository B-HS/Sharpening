'use client'

import type { ComponentProps, FC } from 'react'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

type MemoIconCellProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size' | 'asChild'> & {
    label: string
}

export const MemoIconCell: FC<MemoIconCellProps> = ({ label, className, ...props }) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <Button
                type='button'
                variant='ghost'
                size='bar-icon'
                aria-label={label}
                className={cn('border-s border-border aria-pressed:bg-foreground aria-pressed:text-background', className)}
                {...props}
            />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
    </Tooltip>
)
