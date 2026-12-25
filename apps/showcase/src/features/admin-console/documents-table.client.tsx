'use client'

import Link from 'next/link'
import type { FC, ReactNode } from 'react'
import { ADMIN_TABLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_DOCUMENT_KIND_LABEL, ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { AdminSortHead } from '@features/admin-console/admin-sort-head.client'
import { DocumentVisibilityMarker } from '@features/admin-console/document-visibility-marker'
import { useDocumentsFilter, type DocumentListItem, type DocumentsSortKey } from '@features/admin-console/documents-filter-context.client'
import { cn } from '@shared/lib/cn'
import { Badge } from '@shared/ui/badge'
import { Skeleton } from '@shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@shared/ui/table'

const SKELETON_ROW_IDS = Array.from({ length: 8 }, (_, index) => `skeleton-${index + 1}`)

type DocumentsColumn = {
    key: DocumentsSortKey
    header: string
    className?: string
    cellClassName?: string
    isEndAligned?: boolean
    skeletonClassName: string
    render: (document: DocumentListItem) => ReactNode
}

const COLUMNS: readonly DocumentsColumn[] = [
    {
        key: 'title',
        header: '제목',
        className: '4xl:w-160',
        cellClassName: 'px-0',
        skeletonClassName: 'w-40',
        render: ({ id, title }) => (
            <Link
                href={`${ADMIN_ROUTE.documents}/${id}`}
                title={title}
                className='flex h-full items-center px-3 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                <span className='min-w-0 truncate leading-normal'>{title}</span>
            </Link>
        ),
    },
    {
        key: 'slug',
        header: '주소',
        className: 'w-48 max-2xl:hidden 3xl:w-64',
        cellClassName: 'text-muted-foreground',
        skeletonClassName: 'w-36',
        render: ({ slug }) => (
            <span title={slug} className='block truncate leading-normal'>
                {slug}
            </span>
        ),
    },
    {
        key: 'kind',
        header: '종류',
        className: 'w-20 sm:w-24 xl:w-28',
        skeletonClassName: 'w-10',
        render: ({ kind }) => <Badge variant='outline'>{ADMIN_DOCUMENT_KIND_LABEL[kind]}</Badge>,
    },
    {
        key: 'isPublished',
        header: '공개 상태',
        className: 'w-24 xl:w-28',
        skeletonClassName: 'w-12',
        render: ({ isPublished }) => <DocumentVisibilityMarker isPublished={isPublished} className='flex' />,
    },
    {
        key: 'updatedAt',
        header: '수정 시각',
        className: 'w-33 max-lg:hidden xl:w-40',
        cellClassName: 'font-mono text-2xs text-muted-foreground',
        skeletonClassName: 'w-28',
        render: ({ updatedAt }) => updatedAt,
    },
    {
        key: 'sizeBytes',
        header: '크기',
        className: 'w-20 max-sm:hidden xl:w-28',
        cellClassName: 'font-mono text-2xs',
        isEndAligned: true,
        skeletonClassName: 'w-10',
        render: ({ sizeBytes, sizeLabel }) => <span className={sizeBytes === 0 ? 'text-muted-foreground' : undefined}>{sizeLabel}</span>,
    },
]

type DocumentsTableProps = {
    isLoading?: boolean
}

export const DocumentsTable: FC<DocumentsTableProps> = ({ isLoading = false }) => {
    const { visibleDocuments, sort, toggleSort } = useDocumentsFilter()

    return (
        <div aria-busy={isLoading} className='border-b border-border bg-card'>
            <Table aria-label={isLoading ? '문서 목록 불러오는 중' : '문서 목록'} className={cn('table-fixed', ADMIN_TABLE_CLASS)}>
                <TableHeader>
                    <TableRow>
                        {COLUMNS.map(({ key, header, className, isEndAligned }) => (
                            <AdminSortHead
                                key={key}
                                direction={sort?.key === key ? sort.direction : null}
                                onToggle={() => toggleSort(key)}
                                isEndAligned={isEndAligned}
                                isDisabled={isLoading}
                                className={className}>
                                {header}
                            </AdminSortHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading
                        ? SKELETON_ROW_IDS.map((rowId) => (
                              <TableRow key={rowId}>
                                  {COLUMNS.map(({ key, className, isEndAligned = false, skeletonClassName }) => (
                                      <TableCell key={key} className={className}>
                                          <Skeleton className={cn('h-3 max-w-full', isEndAligned && 'ms-auto', skeletonClassName)} />
                                      </TableCell>
                                  ))}
                              </TableRow>
                          ))
                        : visibleDocuments.map((document) => (
                              <TableRow key={document.id}>
                                  {COLUMNS.map(({ key, className, cellClassName, isEndAligned = false, render }) => (
                                      <TableCell key={key} className={cn(isEndAligned && 'text-end', className, cellClassName)}>
                                          {render(document)}
                                      </TableCell>
                                  ))}
                              </TableRow>
                          ))}
                </TableBody>
            </Table>
        </div>
    )
}
