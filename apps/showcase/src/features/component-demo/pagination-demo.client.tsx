'use client'

import { useState, type FC, type MouseEvent } from 'react'
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@shared/ui/pagination'

const TOTAL_PAGES = 12

const DEFAULT_SIBLING_COUNT = 1

const COMPACT_SIBLING_COUNT = 0

const getVisiblePages = (currentPage: number, siblingCount: number) => {
    const windowStart = Math.max(2, currentPage - siblingCount)
    const windowEnd = Math.min(TOTAL_PAGES - 1, currentPage + siblingCount)
    const middle = Array.from({ length: windowEnd - windowStart + 1 }, (_, index) => windowStart + index)

    return [
        { key: 'page-1', page: 1 },
        ...(windowStart > 2 ? [{ key: 'ellipsis-start', page: null }] : []),
        ...middle.map((page) => ({ key: `page-${page}`, page })),
        ...(windowEnd < TOTAL_PAGES - 1 ? [{ key: 'ellipsis-end', page: null }] : []),
        { key: `page-${TOTAL_PAGES}`, page: TOTAL_PAGES },
    ]
}

export const PaginationDemo: FC = () => {
    const [currentPage, setCurrentPage] = useState(5)

    const handleSelect = (page: number) => (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        setCurrentPage(Math.max(1, Math.min(TOTAL_PAGES, page)))
    }

    const isFirstPage = currentPage <= 1
    const isLastPage = currentPage >= TOTAL_PAGES
    const visiblePages = getVisiblePages(currentPage, DEFAULT_SIBLING_COUNT)
    const compactPages = getVisiblePages(currentPage, COMPACT_SIBLING_COUNT)

    const renderPageItems = (pages: ReturnType<typeof getVisiblePages>, itemClassName?: string) =>
        pages.map(({ key, page }) => (
            <PaginationItem key={`${itemClassName ?? 'all'}-${key}`} className={itemClassName}>
                {page === null ? (
                    <PaginationEllipsis />
                ) : (
                    <PaginationLink href={`#page-${page}`} isActive={page === currentPage} onClick={handleSelect(page)}>
                        {page}
                    </PaginationLink>
                )}
            </PaginationItem>
        ))

    return (
        <div className='flex max-w-3xl flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>default · 단독 배치 · sm 미만에서는 이웃 페이지 생략</p>
                <Pagination>
                    <PaginationContent className='flex-wrap'>
                        <PaginationItem>
                            <PaginationPrevious
                                href='#previous'
                                aria-disabled={isFirstPage}
                                className={isFirstPage ? 'pointer-events-none opacity-40' : undefined}
                                onClick={handleSelect(currentPage - 1)}
                            />
                        </PaginationItem>
                        {renderPageItems(compactPages, 'sm:hidden')}
                        {renderPageItems(visiblePages, 'max-sm:hidden')}
                        <PaginationItem>
                            <PaginationNext
                                href='#next'
                                aria-disabled={isLastPage}
                                className={isLastPage ? 'pointer-events-none opacity-40' : undefined}
                                onClick={handleSelect(currentPage + 1)}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>flush · 바 일체형</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center px-3 text-2xs text-muted-foreground tabular-nums'>
                        <span className='truncate'>
                            <span className='hidden sm:inline'>페이지 </span>
                            {currentPage} / {TOTAL_PAGES}
                        </span>
                    </span>
                    <Pagination variant='flush' className='shrink-0'>
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious
                                    href='#previous'
                                    aria-disabled={isFirstPage}
                                    className={isFirstPage ? 'pointer-events-none opacity-40' : undefined}
                                    onClick={handleSelect(currentPage - 1)}
                                />
                            </PaginationItem>
                            {renderPageItems(compactPages)}
                            <PaginationItem>
                                <PaginationNext
                                    href='#next'
                                    aria-disabled={isLastPage}
                                    className={isLastPage ? 'pointer-events-none opacity-40' : undefined}
                                    onClick={handleSelect(currentPage + 1)}
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            </section>
        </div>
    )
}
