import type { ComponentProps, FC, ReactNode } from 'react'
import { cn } from '../lib/cn'

export type ItemProps = ComponentProps<'div'> & {
    leading?: ReactNode
    trailing?: ReactNode
    title: string
    description?: string
}

export const Item: FC<ItemProps> = ({ className, leading, trailing, title, description, ...props }) => (
    <div
        data-slot='item'
        className={cn(
            'flex items-center justify-between gap-3 border-b border-border bg-card px-3 py-2 transition-colors last:border-b-0 hover:bg-muted/45',
            className,
        )}
        {...props}>
        <div className='flex min-w-0 items-center gap-2.5'>
            {leading && <div className='shrink-0'>{leading}</div>}
            <div className='min-w-0'>
                <p className='truncate text-xs font-medium text-foreground'>{title}</p>
                {description && <p className='truncate text-2xs text-muted-foreground'>{description}</p>}
            </div>
        </div>
        {trailing && <div className='flex shrink-0 items-center gap-1.5'>{trailing}</div>}
    </div>
)
