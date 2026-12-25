'use client'

import { FileText } from 'lucide-react'
import type { FC, MouseEvent } from 'react'
import { ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_DOCUMENT_KIND_LABEL, ADMIN_DOCUMENT_SLUG_PREFIX } from '@entities/admin-console/admin-console.constant'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { DocumentVisibilityMarker } from '@features/admin-console/document-visibility-marker'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'
import { Markdown } from '@shared/ui/markdown'

const TOP_HEADING_OUTSIDE_CODE_PATTERN = /^[ \t]*```[\s\S]*?(?:^[ \t]*```|(?![\s\S]))|^[ \t]*#(?=\s)/gm

const lowerTopHeadings = (body: string) => body.replace(TOP_HEADING_OUTSIDE_CODE_PATTERN, (match) => (match.trimStart() === '#' ? '##' : match))

const scrollToHeading = (event: MouseEvent<HTMLElement>) => {
    const hash = event.target instanceof Element ? event.target.closest('a')?.getAttribute('href') : null

    if (!hash?.startsWith('#')) {
        return
    }

    event.preventDefault()
    event.currentTarget.querySelector(`#${CSS.escape(hash.slice(1))}`)?.scrollIntoView()
}

export const DocumentPreview: FC = () => {
    const { values, openBody } = useDocumentEditor()

    return (
        <section aria-labelledby='document-preview-heading' className='flex min-w-0 flex-1 flex-col'>
            <div className={ADMIN_HEAD_BAR_CLASS}>
                <h2 id='document-preview-heading' className='sr-only'>
                    미리보기
                </h2>
                <div className='flex min-w-0 flex-1 items-center px-3 text-2xs text-muted-foreground'>
                    <span className='truncate leading-normal'>
                        {ADMIN_DOCUMENT_SLUG_PREFIX}
                        <span className='text-foreground'>{values.slug}</span>
                    </span>
                </div>
                <DocumentVisibilityMarker isPublished={values.isPublished} className='shrink-0 border-s border-border px-3' />
            </div>
            <article onClick={scrollToHeading} className='mx-auto flex w-full max-w-4xl flex-1 flex-col border-border bg-card 2xl:border-x'>
                <div className='flex flex-col gap-3 border-b border-border p-4 md:p-6'>
                    <p className='text-2xl font-semibold tracking-tight text-foreground'>{values.title}</p>
                    <div className='flex flex-wrap items-center gap-1.5'>
                        <Badge>{ADMIN_DOCUMENT_KIND_LABEL[values.kind]}</Badge>
                        {values.tags.map((tag) => (
                            <Badge key={tag} variant='outline'>
                                {tag}
                            </Badge>
                        ))}
                    </div>
                </div>
                {values.body.trim() === '' ? (
                    <Empty
                        icon={<FileText className='size-6' />}
                        title='본문이 없습니다'
                        action={
                            <Button variant='outline' size='sm' onClick={openBody}>
                                본문 쓰기
                            </Button>
                        }
                        className='flex-1'
                    />
                ) : (
                    <Markdown content={lowerTopHeadings(values.body)} className='p-4 md:p-6' />
                )}
            </article>
        </section>
    )
}
