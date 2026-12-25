import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'
import { Slot } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { PAGINATION_LABELS } from '../internal/pagination-labels'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import { resolveLabels, type SharpeningLabels } from '../lib/labels'
import { buttonVariants } from './button'

const EDGE_LINK_TOUCH_TARGET = `relative ${COARSE_POINTER_TOUCH_TARGET}`

export type PaginationProps = ComponentProps<'nav'> & {
    variant?: 'default' | 'flush'
}

export const Pagination: FC<PaginationProps> = ({ className, variant = 'default', ...props }) => (
    <nav
        role='navigation'
        aria-label={PAGINATION_LABELS.navigation}
        data-slot='pagination'
        data-variant={variant}
        className={cn('group/pagination flex items-center', variant === 'flush' && 'h-full items-stretch', className)}
        {...props}
    />
)

export const PaginationContent: FC<ComponentProps<'ul'>> = ({ className, ...props }) => (
    <ul
        data-slot='pagination-content'
        className={cn(
            'flex items-center gap-1 group-data-[variant=default]/pagination:pointer-coarse:gap-4 group-data-[variant=flush]/pagination:h-full group-data-[variant=flush]/pagination:items-stretch group-data-[variant=flush]/pagination:gap-0',
            className,
        )}
        {...props}
    />
)

export const PaginationItem: FC<ComponentProps<'li'>> = ({ className, ...props }) => (
    <li
        data-slot='pagination-item'
        className={cn(
            'group-data-[variant=flush]/pagination:flex group-data-[variant=flush]/pagination:h-full group-data-[variant=flush]/pagination:items-stretch',
            className,
        )}
        {...props}
    />
)

export type PaginationLinkProps = ComponentProps<'a'> & {
    isActive?: boolean
    asChild?: boolean
    size?: 'xs' | 'sm' | 'default' | 'bar' | 'bar-sm' | 'icon' | 'icon-sm'
}

export const PaginationLink: FC<PaginationLinkProps> = ({ className, isActive = false, asChild = false, size = 'icon-sm', ...props }) => {
    const Comp = asChild ? Slot.Root : 'a'

    return (
        <Comp
            aria-current={isActive ? 'page' : undefined}
            data-slot='pagination-link'
            data-active={isActive}
            className={cn(
                buttonVariants({ variant: isActive ? 'default' : 'outline', size }),
                'tabular-nums group-data-[variant=flush]/pagination:h-full group-data-[variant=flush]/pagination:min-w-9 group-data-[variant=flush]/pagination:rounded-none group-data-[variant=flush]/pagination:border-0 group-data-[variant=flush]/pagination:border-s group-data-[variant=flush]/pagination:border-border group-data-[variant=flush]/pagination:px-3 group-data-[variant=flush]/pagination:after:hidden',
                isActive && 'border-border pointer-events-none',
                className,
            )}
            {...props}
        />
    )
}

type PaginationStepLinkProps = PaginationLinkProps & {
    labels?: Partial<SharpeningLabels['pagination']>
}

export const PaginationPrevious: FC<PaginationStepLinkProps> = ({ className, children, labels, ...props }) => {
    const text = resolveLabels(PAGINATION_LABELS, labels)

    return (
        <PaginationLink aria-label={text.previousPage} size='sm' className={cn('gap-1 px-2.5', EDGE_LINK_TOUCH_TARGET, className)} {...props}>
            <ChevronLeft className='size-3.5' />
            {children ?? <span className='hidden leading-none sm:inline'>{text.previous}</span>}
        </PaginationLink>
    )
}

export const PaginationNext: FC<PaginationStepLinkProps> = ({ className, children, labels, ...props }) => {
    const text = resolveLabels(PAGINATION_LABELS, labels)

    return (
        <PaginationLink aria-label={text.nextPage} size='sm' className={cn('gap-1 px-2.5', EDGE_LINK_TOUCH_TARGET, className)} {...props}>
            {children ?? <span className='hidden leading-none sm:inline'>{text.next}</span>}
            <ChevronRight className='size-3.5' />
        </PaginationLink>
    )
}

export const PaginationEllipsis: FC<ComponentProps<'span'>> = ({ className, ...props }) => (
    <span
        aria-hidden='true'
        data-slot='pagination-ellipsis'
        className={cn(
            'flex size-7 items-center justify-center text-muted-foreground group-data-[variant=flush]/pagination:h-full group-data-[variant=flush]/pagination:w-auto group-data-[variant=flush]/pagination:min-w-9 group-data-[variant=flush]/pagination:border-s group-data-[variant=flush]/pagination:border-border group-data-[variant=flush]/pagination:px-3',
            className,
        )}
        {...props}>
        <MoreHorizontal className='size-3.5' />
    </span>
)
