'use client'

import Link from 'next/link'
import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_DOCUMENT_KIND_LABEL, ADMIN_DOCUMENT_KINDS, ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { AdminSummarySection } from '@features/admin-console/admin-summary-section'
import { DocumentVisibilityMarker } from '@features/admin-console/document-visibility-marker'
import { useDocumentsFilter } from '@features/admin-console/documents-filter-context.client'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { cn } from '@shared/lib/cn'
import { Progress } from '@shared/ui/progress'

const RECENT_CHANGE_COUNT = 24
const SUMMARY_ROW_CLASS = cn(ADMIN_ROW_CLASS.single, 'last:border-b')
const RECENT_ROW_CLASS = cn(SUMMARY_ROW_CLASS, 'max-4xl:nth-[n+11]:hidden')
const COUNT_SKELETON_CELLS = ['w-14', 'h-1.5 min-w-0 flex-1', 'w-10']
const RECENT_SKELETON_CELLS = ['me-auto w-40 min-w-0 shrink', 'w-27']

type DocumentsSummaryProps = {
    isLoading?: boolean
}

export const DocumentsSummary: FC<DocumentsSummaryProps> = ({ isLoading = false }) => {
    const { loadedDocuments } = useDocumentsFilter()

    const kindRows = ADMIN_DOCUMENT_KINDS.map((kind) => ({
        id: kind,
        label: ADMIN_DOCUMENT_KIND_LABEL[kind],
        count: loadedDocuments.filter((document) => document.kind === kind).length,
    }))
    const publishedCount = loadedDocuments.filter(({ isPublished }) => isPublished).length
    const visibilityRows = [
        { isPublished: true, label: '공개', count: publishedCount },
        { isPublished: false, label: '비공개', count: loadedDocuments.length - publishedCount },
    ]
    const recentChanges = loadedDocuments
        .flatMap(({ id, title, history }) => history.map((change) => ({ ...change, documentId: id, documentTitle: title })))
        .toSorted((left, right) => right.occurredAt.localeCompare(left.occurredAt))
        .slice(0, RECENT_CHANGE_COUNT)

    const renderCount = (label: string, count: number) => (
        <>
            <Progress value={count} max={loadedDocuments.length} aria-label={`${label} 비중`} className='min-w-0 flex-1' />
            <span className={cn(OVERVIEW_ROW.numberClassName, 'w-10', count === 0 && 'text-muted-foreground')}>{count}</span>
        </>
    )

    return (
        <aside
            aria-label='문서 요약'
            aria-busy={isLoading}
            className='flex w-context-panel shrink-0 flex-col border-s border-border bg-card max-2xl:hidden 4xl:w-120'>
            <AdminSummarySection
                id='documents-kinds'
                title='종류별 문서'
                rowCount={kindRows.length}
                rowClassName={SUMMARY_ROW_CLASS}
                skeletonCells={COUNT_SKELETON_CELLS}
                isLoading={isLoading}>
                {kindRows.map(({ id, label, count }) => (
                    <li key={id} className={SUMMARY_ROW_CLASS}>
                        <div className={OVERVIEW_ROW.className}>
                            <span className='w-14 shrink-0 leading-normal'>{label}</span>
                            {renderCount(label, count)}
                        </div>
                    </li>
                ))}
            </AdminSummarySection>
            <AdminSummarySection
                id='documents-visibility'
                title='공개 상태별 문서'
                rowCount={visibilityRows.length}
                rowClassName={SUMMARY_ROW_CLASS}
                skeletonCells={COUNT_SKELETON_CELLS}
                isLoading={isLoading}>
                {visibilityRows.map(({ isPublished, label, count }) => (
                    <li key={label} className={SUMMARY_ROW_CLASS}>
                        <div className={OVERVIEW_ROW.className}>
                            <DocumentVisibilityMarker isPublished={isPublished} className='w-14 shrink-0' />
                            {renderCount(label, count)}
                        </div>
                    </li>
                ))}
            </AdminSummarySection>
            <AdminSummarySection
                id='documents-recent-changes'
                title='최근 변경'
                note='수정 시각'
                rowCount={recentChanges.length}
                rowClassName={RECENT_ROW_CLASS}
                skeletonCells={RECENT_SKELETON_CELLS}
                isLoading={isLoading}>
                {recentChanges.map(({ id, occurredAt, summary, documentId, documentTitle }) => (
                    <li key={id} className={RECENT_ROW_CLASS}>
                        <Link
                            href={`${ADMIN_ROUTE.documents}/${documentId}`}
                            title={`${summary} · ${documentTitle}`}
                            className={OVERVIEW_ROW.linkClassName}>
                            <span className='flex min-w-0 flex-1 items-center gap-1 leading-normal tabular-nums'>
                                <span className='max-w-full shrink-0 truncate font-medium'>{summary}</span>
                                <span className='min-w-0 truncate text-muted-foreground'>· {documentTitle}</span>
                            </span>
                            <time className={OVERVIEW_ROW.numberClassName}>{occurredAt}</time>
                        </Link>
                    </li>
                ))}
            </AdminSummarySection>
        </aside>
    )
}
