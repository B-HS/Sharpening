'use client'

import { Label as RadixLabel } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type LabelProps = ComponentProps<typeof RadixLabel.Root>

export const Label: FC<LabelProps> = ({ className, ...props }) => (
    <RadixLabel.Root
        data-slot='label'
        className={cn(
            'flex items-center gap-1.5 text-xs leading-none font-medium text-foreground select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-40',
            className,
        )}
        {...props}
    />
)
