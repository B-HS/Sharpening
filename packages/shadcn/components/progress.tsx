'use client'

import type { ComponentProps, FC } from 'react'
import { Progress as RadixProgress } from 'radix-ui'
import { cn } from '../lib/cn'

export type ProgressProps = ComponentProps<typeof RadixProgress.Root>

const DEFAULT_MAX = 100

export const Progress: FC<ProgressProps> = ({ className, value = 0, max = DEFAULT_MAX, ...props }) => {
    const safeMax = max > 0 ? max : DEFAULT_MAX
    const clamped = Math.max(0, Math.min(safeMax, value ?? 0))
    const percent = (clamped / safeMax) * 100

    return (
        <RadixProgress.Root
            data-slot='progress'
            value={clamped}
            max={safeMax}
            aria-valuenow={clamped}
            className={cn('relative h-1.5 w-full overflow-hidden rounded-none bg-muted', className)}
            {...props}>
            <RadixProgress.Indicator
                data-slot='progress-indicator'
                className='size-full bg-primary transition-transform duration-200 ease-standard'
                style={{ transform: `translateX(-${100 - percent}%)` }}
            />
        </RadixProgress.Root>
    )
}
