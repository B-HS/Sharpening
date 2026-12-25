'use client'

import Link from 'next/link'
import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_DOCUMENT_KIND_LABEL, ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import type { AdminDocument } from '@entities/admin-console/admin-console.type'
import { useSavedDocuments } from '@features/admin-console/document-store.client'
import { resetDocumentsFilters } from '@features/admin-console/documents-list-state.client'
import { OverviewFootLink } from '@features/admin-console/overview-foot-link.client'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { OverviewSection } from '@features/admin-console/overview-section.client'
import { cn } from '@shared/lib/cn'

type OverviewDocumentsSectionProps = {
    documents: readonly Pick<AdminDocument, 'id' | 'title' | 'kind' | 'updatedAt'>[]
}

export const OverviewDocumentsSection: FC<OverviewDocumentsSectionProps> = ({ documents }) => {
    const savedDocuments = useSavedDocuments()

    return (
        <OverviewSection
            id='updated-documents'
            title='최근 수정한 문서'
            emptyTitle='문서가 없습니다'
            note='수정 시각'
            foot={<OverviewFootLink href={ADMIN_ROUTE.documents} label='문서 전체 보기' count={documents.length} onClick={resetDocumentsFilters} />}
            skeletonCells={[OVERVIEW_ROW.skeletonTitleClassName, 'w-14', 'w-26.5']}
            isWideOnly>
            {documents
                .map((document) => savedDocuments[document.id] ?? document)
                .toSorted((left, right) => right.updatedAt.localeCompare(left.updatedAt))
                .slice(0, OVERVIEW_ROW.count)
                .map(({ id, title, kind, updatedAt }) => (
                    <li key={id} className={ADMIN_ROW_CLASS.single}>
                        <Link href={`${ADMIN_ROUTE.documents}/${id}`} className={OVERVIEW_ROW.linkClassName}>
                            <span title={title} className={cn(OVERVIEW_ROW.titleClassName, 'font-medium')}>
                                {title}
                            </span>
                            <span className={cn(OVERVIEW_ROW.metaClassName, 'w-14')}>{ADMIN_DOCUMENT_KIND_LABEL[kind]}</span>
                            <span className={OVERVIEW_ROW.numberClassName}>{updatedAt}</span>
                        </Link>
                    </li>
                ))}
        </OverviewSection>
    )
}
