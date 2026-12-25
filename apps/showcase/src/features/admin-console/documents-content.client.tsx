'use client'

import { FileText } from 'lucide-react'
import { useRef, type FC } from 'react'
import { flushSync } from 'react-dom'
import { AdminLoadError } from '@features/admin-console/admin-load-error.client'
import { useDocumentsFilter } from '@features/admin-console/documents-filter-context.client'
import { DocumentsSummary } from '@features/admin-console/documents-summary.client'
import { DocumentsTable } from '@features/admin-console/documents-table.client'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

export const DocumentsContent: FC = () => {
    const listRef = useRef<HTMLDivElement>(null)

    const { loadedDocuments, visibleDocuments, viewState, setViewState, resetFilters } = useDocumentsFilter()
    const isLoading = viewState === 'loading'

    const showListAndFocus = (showList: () => void) => {
        flushSync(showList)
        listRef.current?.focus({ preventScroll: true })
    }

    if (viewState === 'error') {
        return <AdminLoadError title='문서 목록을 불러오지 못했습니다' onRetry={() => setViewState('ready')} className='flex-1' />
    }

    if (loadedDocuments.length === 0) {
        return (
            <Empty
                icon={<FileText className='size-6' />}
                title='등록된 문서가 없습니다'
                action={
                    <Button variant='outline' size='sm' onClick={() => showListAndFocus(() => setViewState('ready'))}>
                        다시 불러오기
                    </Button>
                }
                className='flex-1'
            />
        )
    }

    return (
        <div
            ref={listRef}
            role='group'
            tabIndex={-1}
            aria-label='문서 목록과 요약'
            className='flex grow flex-col overflow-clip focus-visible:-outline-offset-1'>
            <div className='-mb-px flex grow'>
                <div className='flex min-w-0 flex-1 flex-col'>
                    {isLoading || visibleDocuments.length > 0 ? (
                        <DocumentsTable isLoading={isLoading} />
                    ) : (
                        <Empty
                            icon={<FileText className='size-6' />}
                            title='조건에 맞는 문서가 없습니다'
                            action={
                                <Button variant='outline' size='sm' onClick={() => showListAndFocus(resetFilters)}>
                                    필터 초기화
                                </Button>
                            }
                            className='flex-1'
                        />
                    )}
                </div>
                <DocumentsSummary isLoading={isLoading} />
            </div>
        </div>
    )
}
