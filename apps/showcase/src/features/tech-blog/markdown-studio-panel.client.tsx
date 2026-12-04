'use client'

import { useRef, useState, type FC } from 'react'
import { RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@shared/ui/button'
import { Editor } from '@shared/ui/editor'
import { Markdown } from '@shared/ui/markdown'
import { ScrollbarToc } from '@shared/ui/scrollbar-toc'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'

type MarkdownStudioPanelProps = {
    initialMarkdown: string
}

export const MarkdownStudioPanel: FC<MarkdownStudioPanelProps> = ({ initialMarkdown }) => {
    const articleRef = useRef<HTMLElement>(null)
    const [markdownValue, setMarkdownValue] = useState(initialMarkdown)
    const [activeTab, setActiveTab] = useState<'reader' | 'editor'>('reader')

    const handleResetMarkdown = () => {
        setMarkdownValue(initialMarkdown)
        toast.info('기본 기술 문서 원문으로 복원했습니다.')
    }

    return (
        <section id='markdown-article' aria-label='마크다운 리더 및 실시간 편집 스튜디오' className='flex flex-col border-b border-border bg-card'>
            <Tabs value={activeTab} onValueChange={(next) => setActiveTab(next as 'reader' | 'editor')}>
                <div className='flex h-9 items-stretch justify-between border-b border-border bg-muted/35'>
                    <TabsList className='border-b-0 bg-transparent'>
                        <TabsTrigger value='reader'>아티클 리더 & Scrollbar TOC</TabsTrigger>
                        <TabsTrigger value='editor'>실시간 Markdown Editor</TabsTrigger>
                    </TabsList>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar-sm'
                        onClick={handleResetMarkdown}
                        className='border-l border-border text-muted-foreground hover:text-foreground'>
                        <RotateCcw className='size-3' />
                        <span>원문 복원</span>
                    </Button>
                </div>

                <TabsContent value='reader' className='p-4 sm:p-6'>
                    <article ref={articleRef} className='max-w-4xl'>
                        <Markdown content={markdownValue} />
                    </article>
                    <ScrollbarToc containerRef={articleRef} contentKey={`${activeTab}-${markdownValue.length}`} />
                </TabsContent>

                <TabsContent value='editor' className='p-0'>
                    <Editor
                        value={markdownValue}
                        onChange={setMarkdownValue}
                        defaultViewMode='split'
                        className='border-0'
                        minHeightClassName='min-h-96'
                    />
                </TabsContent>
            </Tabs>
        </section>
    )
}
