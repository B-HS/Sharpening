import { ChevronRight, MoreHorizontal } from 'lucide-react'
import { Slot } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'
import { resolveLabels, type SharpeningLabels } from '../lib/labels'

const DEFAULT_LABELS: SharpeningLabels['breadcrumb'] = { ellipsis: '생략됨' }

export const Breadcrumb: FC<ComponentProps<'nav'>> = (props) => <nav aria-label='breadcrumb' data-slot='breadcrumb' {...props} />

export const BreadcrumbList: FC<ComponentProps<'ol'>> = ({ className, ...props }) => (
    <ol
        data-slot='breadcrumb-list'
        className={cn('flex flex-wrap items-center gap-1.5 text-2xs leading-none text-muted-foreground', className)}
        {...props}
    />
)

export const BreadcrumbItem: FC<ComponentProps<'li'>> = ({ className, ...props }) => (
    <li data-slot='breadcrumb-item' className={cn('inline-flex items-center gap-1.5 leading-none', className)} {...props} />
)

export type BreadcrumbLinkProps = ComponentProps<'a'> & {
    asChild?: boolean
}

export const BreadcrumbLink: FC<BreadcrumbLinkProps> = ({ asChild = false, className, ...props }) => {
    const Comp = asChild ? Slot.Root : 'a'
    return <Comp data-slot='breadcrumb-link' className={cn('transition-colors hover:text-foreground', className)} {...props} />
}

export const BreadcrumbPage: FC<ComponentProps<'span'>> = ({ className, ...props }) => (
    <span
        role='link'
        aria-disabled='true'
        aria-current='page'
        data-slot='breadcrumb-page'
        className={cn('font-medium text-foreground', className)}
        {...props}
    />
)

export const BreadcrumbSeparator: FC<ComponentProps<'li'>> = ({ children, className, ...props }) => (
    <li
        role='presentation'
        aria-hidden='true'
        data-slot='breadcrumb-separator'
        className={cn('inline-flex items-center justify-center [&>svg]:block [&>svg]:size-3', className)}
        {...props}>
        {children ?? <ChevronRight />}
    </li>
)

export const BreadcrumbEllipsis: FC<ComponentProps<'span'> & { labels?: Partial<SharpeningLabels['breadcrumb']> }> = ({
    labels,
    className,
    ...props
}) => {
    const text = resolveLabels(DEFAULT_LABELS, labels)

    return (
        <span data-slot='breadcrumb-ellipsis' className={cn('flex size-5 items-center justify-center', className)} {...props}>
            <MoreHorizontal className='size-3.5' />
            <span className='sr-only'>{text.ellipsis}</span>
        </span>
    )
}
