import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'
import { VirtualScroll } from './virtual-scroll'

export const Table: FC<ComponentProps<'table'>> = ({ className, ...props }) => (
    <div data-slot='table-container' className='isolate w-full'>
        <VirtualScroll orientation='horizontal' enableDragSwipe={false} enableWheelHorizontal={false} viewportClassName='relative'>
            <table data-slot='table' className={cn('w-full border-collapse text-xs tabular-nums', className)} {...props} />
        </VirtualScroll>
    </div>
)

export const TableHeader: FC<ComponentProps<'thead'>> = ({ className, ...props }) => (
    <thead data-slot='table-header' className={cn('bg-muted/45 [&_tr]:border-b [&_tr]:border-border', className)} {...props} />
)

export const TableBody: FC<ComponentProps<'tbody'>> = ({ className, ...props }) => (
    <tbody data-slot='table-body' className={cn('[&_tr:last-child]:border-0', className)} {...props} />
)

export const TableRow: FC<ComponentProps<'tr'>> = ({ className, ...props }) => (
    <tr data-slot='table-row' className={cn('border-b border-border transition-colors hover:bg-muted/40', className)} {...props} />
)

export const TableHead: FC<ComponentProps<'th'>> = ({ className, ...props }) => (
    <th
        data-slot='table-head'
        className={cn(
            'h-8 px-3 text-start align-middle text-2xs font-medium tracking-[0.025em] text-muted-foreground uppercase whitespace-nowrap',
            className,
        )}
        {...props}
    />
)

export const TableCell: FC<ComponentProps<'td'>> = ({ className, ...props }) => (
    <td data-slot='table-cell' className={cn('px-3 py-2 align-middle whitespace-nowrap text-foreground', className)} {...props} />
)
