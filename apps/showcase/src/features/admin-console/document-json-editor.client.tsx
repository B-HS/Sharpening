'use client'

import { useRef, type FC } from 'react'
import { ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Marker } from '@shared/ui/marker'
import { Textarea } from '@shared/ui/textarea'

const JSON_TEXT_CLASS = 'col-start-1 row-start-1 min-w-0 py-3 font-mono text-xs leading-5 break-all whitespace-pre-wrap'
const JSON_LINE_INSET_CLASS = 'ps-13 pe-3'

export const DocumentJsonEditor: FC = () => {
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const linesRef = useRef<HTMLDivElement>(null)

    const { jsonText, jsonIssue, isJsonDetached, setJsonText, restoreJsonText } = useDocumentEditor()
    const lines = jsonText.split('\n')

    const handleIssueSelect = (line: number) => {
        const start = lines.slice(0, line - 1).reduce((offset, content) => offset + content.length + 1, 0)

        textareaRef.current?.focus({ preventScroll: true })
        textareaRef.current?.setSelectionRange(start, start + (lines[line - 1]?.length ?? 0))
        linesRef.current?.children[line - 1]?.scrollIntoView({ block: 'center' })
    }

    const handleRestore = () => {
        restoreJsonText()
        textareaRef.current?.focus({ preventScroll: true })
    }

    return (
        <section aria-labelledby='document-json-heading' className='flex min-w-0 flex-1 flex-col bg-card'>
            <div className={ADMIN_HEAD_BAR_CLASS}>
                <h2 id='document-json-heading' className='flex items-center px-3 text-xs font-semibold'>
                    JSON
                </h2>
                <span className='flex items-center px-3 text-2xs text-muted-foreground'>
                    <span>
                        <span className='font-mono tabular-nums'>{lines.length}</span>줄
                    </span>
                </span>
            </div>
            <div dir='ltr' className='relative grid min-h-96 flex-1'>
                <div aria-hidden='true' className='absolute inset-y-0 inset-s-0 w-10 border-e border-border bg-background' />
                <div ref={linesRef} aria-hidden='true' className={JSON_TEXT_CLASS}>
                    {lines.map((content, index) => {
                        const hasIssue = jsonIssue?.line === index + 1

                        return (
                            <div key={index} className={cn('relative', JSON_LINE_INSET_CLASS, hasIssue && 'bg-destructive/15')}>
                                <span
                                    className={cn(
                                        'absolute inset-s-0 w-10 pe-2 text-end text-2xs leading-5 tabular-nums',
                                        hasIssue ? 'font-medium text-destructive' : 'text-muted-foreground',
                                    )}>
                                    {index + 1}
                                </span>
                                <span className='invisible'>{content === '' ? ' ' : content}</span>
                            </div>
                        )
                    })}
                </div>
                <Textarea
                    ref={textareaRef}
                    value={jsonText}
                    onChange={(event) => setJsonText(event.target.value)}
                    aria-label='문서 JSON'
                    aria-invalid={jsonIssue !== null}
                    aria-describedby={jsonIssue ? 'document-json-issue' : undefined}
                    autoCapitalize='none'
                    autoComplete='off'
                    spellCheck={false}
                    className={cn(
                        JSON_TEXT_CLASS,
                        JSON_LINE_INSET_CLASS,
                        'relative resize-none overflow-hidden rounded-none border-0 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                    )}
                />
            </div>
            {jsonIssue && (
                <div
                    id='document-json-issue'
                    role='status'
                    className='flex flex-col border-t border-border bg-card sm:flex-row sm:items-stretch md:sticky md:bottom-0'>
                    <div className='flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-xs'>
                        <Marker tone='destructive' label={`${jsonIssue.line}번째 줄`} className='shrink-0 text-destructive' />
                        <span className='min-w-0 tabular-nums'>{jsonIssue.message}</span>
                    </div>
                    <div className='flex h-9 shrink-0 items-stretch border-t border-border sm:h-auto sm:border-s sm:border-t-0'>
                        <Button size='bar' variant='ghost' className='max-sm:flex-1' onClick={() => handleIssueSelect(jsonIssue.line)}>
                            줄로 이동
                        </Button>
                        {isJsonDetached && (
                            <Button size='bar' variant='ghost' className='border-s border-border max-sm:flex-1' onClick={handleRestore}>
                                고치기 전으로
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </section>
    )
}
