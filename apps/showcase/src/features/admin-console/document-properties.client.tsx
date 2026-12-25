'use client'

import type { FC } from 'react'
import { ADMIN_HEAD_BAR_CLASS, ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { cn } from '@shared/lib/cn'

export const DocumentProperties: FC = () => {
    const { savedDocument } = useDocumentEditor()

    const properties = [
        { label: '문서 ID', value: savedDocument.id, isMono: true },
        { label: '만든 시각', value: savedDocument.createdAt, isMono: true },
        { label: '수정 시각', value: savedDocument.updatedAt, isMono: true },
        { label: '크기', value: savedDocument.sizeLabel, isMono: true, isMuted: savedDocument.sizeBytes === 0 },
        { label: '만든 사람', value: savedDocument.author },
    ]

    return (
        <aside
            aria-label='문서 정보'
            className='flex shrink-0 flex-col max-xl:border-t max-xl:border-border xl:w-context-panel xl:border-s xl:border-border'>
            <section aria-labelledby='document-properties-heading' className='border-b border-border'>
                <div className={ADMIN_HEAD_BAR_CLASS}>
                    <h2 id='document-properties-heading' className='flex items-center px-3 text-xs font-semibold'>
                        속성
                    </h2>
                </div>
                <dl>
                    {properties.map(({ label, value, isMono, isMuted }) => (
                        <div key={label} className={cn(ADMIN_ROW_CLASS.property, 'justify-between gap-3 px-3')}>
                            <dt className='flex shrink-0 items-center text-muted-foreground'>{label}</dt>
                            <dd
                                className={cn(
                                    'flex min-w-0 items-center tabular-nums',
                                    isMono && 'font-mono text-2xs',
                                    isMuted ? 'text-muted-foreground' : 'text-foreground',
                                )}>
                                {value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>
            <section aria-labelledby='document-history-heading' className='border-border xl:border-b'>
                <div className={ADMIN_HEAD_BAR_CLASS}>
                    <h2 id='document-history-heading' className='flex items-center gap-2 px-3 text-xs font-semibold'>
                        변경 이력
                        <span className='font-mono text-2xs font-normal text-muted-foreground tabular-nums'>{savedDocument.history.length}</span>
                    </h2>
                </div>
                <ol>
                    {savedDocument.history.map(({ id, occurredAt, actor, summary }) => (
                        <li key={id} className={cn(ADMIN_ROW_CLASS.single, 'items-center gap-3 px-3')}>
                            <time className='shrink-0 font-mono text-2xs text-muted-foreground tabular-nums'>{occurredAt}</time>
                            <span title={summary} className='min-w-0 flex-1 truncate leading-normal'>
                                {summary}
                            </span>
                            <span className='shrink-0 text-2xs text-muted-foreground'>{actor}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </aside>
    )
}
