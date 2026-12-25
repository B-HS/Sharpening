'use client'

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { cn } from '@shared/lib/cn'
import { TableHead } from '@shared/ui/table'

const SORT_ICON = {
    ascending: ArrowUp,
    descending: ArrowDown,
} as const

type AdminSortHeadProps = {
    direction: keyof typeof SORT_ICON | null
    onToggle: () => void
    isEndAligned?: boolean
    isDisabled?: boolean
    className?: string
    children: ReactNode
}

export const AdminSortHead: FC<AdminSortHeadProps> = ({ direction, onToggle, isEndAligned = false, isDisabled = false, className, children }) => {
    const SortIcon = direction ? SORT_ICON[direction] : ArrowUpDown

    return (
        <TableHead aria-sort={direction ?? 'none'} className={cn('px-0', className)}>
            <button
                type='button'
                disabled={isDisabled}
                onClick={onToggle}
                className={cn(
                    'flex h-full w-full items-center gap-1 px-3 leading-none tracking-[0.025em] whitespace-nowrap transition-colors outline-none hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-40',
                    isEndAligned && 'justify-end',
                    direction && 'text-foreground',
                )}>
                {children}
                <SortIcon aria-hidden='true' className={cn('block size-3 shrink-0', direction && 'text-signal')} />
            </button>
        </TableHead>
    )
}
