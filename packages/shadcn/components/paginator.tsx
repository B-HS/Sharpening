'use client'

import type { FC, MouseEvent } from 'react'
import { ChevronsLeft, ChevronsRight } from 'lucide-react'
import { PAGINATION_LABELS } from '../internal/pagination-labels'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from './pagination'

export type PaginatorProps = {
    currentPage: number
    totalPages: number
    windowSize?: number
    variant?: 'default' | 'flush'
    hasEdgeButtons?: boolean
    onPageChange?: (page: number) => void
    getHref?: (page: number) => string
    labels?: Partial<SharpeningLabels['pagination']>
    className?: string
}

const buildPageTokens = (currentPage: number, totalPages: number, windowSize: number): readonly (number | 'ellipsis-left' | 'ellipsis-right')[] => {
    if (totalPages <= windowSize + 2) {
        return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const half = Math.floor(windowSize / 2)
    let start = Math.max(2, currentPage - half)
    let end = Math.min(totalPages - 1, currentPage + half)

    if (currentPage <= half + 1) {
        start = 2
        end = Math.min(totalPages - 1, windowSize)
    } else if (currentPage >= totalPages - half) {
        start = Math.max(2, totalPages - windowSize + 1)
        end = totalPages - 1
    }

    const tokens: (number | 'ellipsis-left' | 'ellipsis-right')[] = [1]

    if (start > 2) {
        tokens.push('ellipsis-left')
    }

    for (let page = start; page <= end; page += 1) {
        tokens.push(page)
    }

    if (end < totalPages - 1) {
        tokens.push('ellipsis-right')
    }

    tokens.push(totalPages)
    return tokens
}

export const Paginator: FC<PaginatorProps> = ({
    currentPage,
    totalPages,
    windowSize = 5,
    variant = 'default',
    hasEdgeButtons = true,
    onPageChange,
    getHref,
    labels,
    className,
}) => {
    const text = useLabels('pagination', PAGINATION_LABELS, labels)
    const safeTotal = Math.max(1, totalPages)
    const safeCurrent = Math.max(1, Math.min(safeTotal, currentPage))
    const tokens = buildPageTokens(safeCurrent, safeTotal, windowSize)

    const resolveHref = (page: number) => (getHref ? getHref(page) : `#page-${page}`)

    const handleSelect = (page: number) => (event: MouseEvent<HTMLAnchorElement>) => {
        if (!onPageChange) {
            return
        }

        event.preventDefault()
        if (page !== safeCurrent) {
            onPageChange(page)
        }
    }

    return (
        <Pagination aria-label={text.navigation} data-slot='paginator' variant={variant} className={className}>
            <PaginationContent>
                {hasEdgeButtons && (
                    <PaginationItem>
                        <PaginationLink
                            href={resolveHref(1)}
                            aria-label={text.firstPage}
                            aria-disabled={safeCurrent <= 1}
                            onClick={handleSelect(1)}
                            className={cn(safeCurrent <= 1 && 'pointer-events-none opacity-40')}>
                            <ChevronsLeft className='size-3.5' />
                        </PaginationLink>
                    </PaginationItem>
                )}

                <PaginationItem>
                    <PaginationPrevious
                        labels={text}
                        href={resolveHref(Math.max(1, safeCurrent - 1))}
                        aria-disabled={safeCurrent <= 1}
                        onClick={handleSelect(Math.max(1, safeCurrent - 1))}
                        className={cn(safeCurrent <= 1 && 'pointer-events-none opacity-40')}
                    />
                </PaginationItem>

                {tokens.map((token) => {
                    if (token === 'ellipsis-left' || token === 'ellipsis-right') {
                        return (
                            <PaginationItem key={token}>
                                <PaginationEllipsis />
                            </PaginationItem>
                        )
                    }

                    return (
                        <PaginationItem key={`page-${token}`}>
                            <PaginationLink href={resolveHref(token)} isActive={token === safeCurrent} onClick={handleSelect(token)}>
                                {token}
                            </PaginationLink>
                        </PaginationItem>
                    )
                })}

                <PaginationItem>
                    <PaginationNext
                        labels={text}
                        href={resolveHref(Math.min(safeTotal, safeCurrent + 1))}
                        aria-disabled={safeCurrent >= safeTotal}
                        onClick={handleSelect(Math.min(safeTotal, safeCurrent + 1))}
                        className={cn(safeCurrent >= safeTotal && 'pointer-events-none opacity-40')}
                    />
                </PaginationItem>

                {hasEdgeButtons && (
                    <PaginationItem>
                        <PaginationLink
                            href={resolveHref(safeTotal)}
                            aria-label={text.lastPage}
                            aria-disabled={safeCurrent >= safeTotal}
                            onClick={handleSelect(safeTotal)}
                            className={cn(safeCurrent >= safeTotal && 'pointer-events-none opacity-40')}>
                            <ChevronsRight className='size-3.5' />
                        </PaginationLink>
                    </PaginationItem>
                )}
            </PaginationContent>
        </Pagination>
    )
}
