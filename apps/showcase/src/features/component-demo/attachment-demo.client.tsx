'use client'

import { useState, type FC } from 'react'
import { RotateCcw } from 'lucide-react'
import { Attachment } from '@shared/ui/attachment'
import { Button } from '@shared/ui/button'
import { cn } from '@shared/lib/cn'

const KIND_SAMPLES = [
    { id: 'kind-1', name: 'release-notes.md', sizeLabel: '4 KB', mime: 'text/markdown' },
    { id: 'kind-2', name: 'deploy-report.pdf', sizeLabel: '1.2 MB', mime: 'application/pdf' },
    { id: 'kind-3', name: 'staging.env.example', mime: 'text/plain' },
    { id: 'kind-4', name: '체크리스트' },
] as const

const INITIAL_FILES = [
    { id: 'file-1', name: 'workspace-config.json', sizeLabel: '12 KB', mime: 'text/json' },
    { id: 'file-2', name: 'incident-timeline.md', sizeLabel: '6 KB', mime: 'text/markdown' },
    { id: 'file-3', name: 'architecture-diagram.png', sizeLabel: '842 KB', mime: 'image/png' },
    { id: 'file-4', name: '2026-4분기-배포-회고록-최종본.pdf', sizeLabel: '3.4 MB', mime: 'application/pdf' },
] as const

export const AttachmentDemo: FC = () => {
    const [files, setFiles] = useState<readonly (typeof INITIAL_FILES)[number][]>(INITIAL_FILES)

    const handleRemove = (id: string) => setFiles((prev) => prev.filter((file) => file.id !== id))

    const handleReset = () => setFiles(INITIAL_FILES)

    return (
        <div className='flex max-w-2xl min-w-0 flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>mime 별 아이콘 · 크기 · 읽기 전용</p>
                <div className='flex flex-wrap items-center gap-1.5 pointer-coarse:gap-y-4'>
                    {KIND_SAMPLES.map((file) => (
                        <Attachment key={file.id} {...file} />
                    ))}
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>제거 버튼 · 긴 파일명 줄임</p>
                <div className='flex min-w-0 flex-col gap-3 border border-border bg-card p-3'>
                    <div className='flex min-h-7 flex-wrap items-center gap-1.5 pointer-coarse:gap-y-4'>
                        {files.map((file) => (
                            <Attachment
                                key={file.id}
                                name={file.name}
                                sizeLabel={file.sizeLabel}
                                mime={file.mime}
                                onRemove={() => handleRemove(file.id)}
                                className='max-w-56'
                            />
                        ))}
                        {files.length === 0 && <p className='text-xs text-muted-foreground'>첨부된 파일이 없습니다.</p>}
                    </div>
                    <div className='flex items-center justify-between gap-2 border-t border-border pt-3'>
                        <p className='text-xs text-muted-foreground'>
                            첨부{' '}
                            <span className={cn('font-mono tabular-nums', files.length === 0 ? 'text-muted-foreground' : 'text-foreground')}>
                                {files.length}
                            </span>
                            건
                        </p>
                        <Button variant='outline' size='sm' onClick={handleReset} disabled={files.length === INITIAL_FILES.length}>
                            <RotateCcw />
                            다시 채우기
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    )
}
