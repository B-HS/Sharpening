import { Hammer } from 'lucide-react'
import type { FC } from 'react'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { ComponentClientDemo } from '@features/component-doc/component-client-demo.generated.client'
import { CodeBlock } from '@shared/ui/code-block'
import { Empty } from '@shared/ui/empty'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'
import { COMPONENT_SERVER_DEMO_LOADERS } from '@widgets/component-doc/component-server-demo-loaders.generated'
import { ComponentDocSection } from '@widgets/component-doc/component-doc-section'
import { COMPONENT_DOC_SECTIONS } from '@widgets/component-doc/component-doc-sections'

const PREVIEW_CELL_CLASS = 'xl:col-span-8 4xl:col-span-6'
const PREVIEW_TAB = { demo: 'demo', code: 'code' } as const

type ComponentDocPreviewProps = {
    doc: ComponentDoc
}

export const ComponentDocPreview: FC<ComponentDocPreviewProps> = async ({ doc }) => {
    const loadServerDemo = COMPONENT_SERVER_DEMO_LOADERS[doc.slug]
    const ServerDemo = loadServerDemo ? await loadServerDemo() : null

    if (!doc.demo || (!doc.demo.isClient && !ServerDemo)) {
        return (
            <ComponentDocSection section='preview' className={PREVIEW_CELL_CLASS}>
                <div data-slot='component-doc-stage' data-state='pending' className='flex min-h-56 flex-1 flex-col bg-background'>
                    <Empty
                        icon={<Hammer className='size-6' />}
                        title='데모를 준비하고 있습니다'
                        description='실제 동작 미리보기와 사용법 코드는 작성되는 대로 이 자리에 표시됩니다.'
                        className='flex-1 bg-transparent'
                    />
                </div>
            </ComponentDocSection>
        )
    }

    return (
        <ComponentDocSection section='preview' isHeadingBarHidden className={PREVIEW_CELL_CLASS}>
            <Tabs defaultValue={PREVIEW_TAB.demo} className='min-h-0 flex-1'>
                <div className='flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-muted/35'>
                    <TabsList className='border-b-0 bg-transparent'>
                        <TabsTrigger value={PREVIEW_TAB.demo}>{COMPONENT_DOC_SECTIONS.preview.title}</TabsTrigger>
                        <TabsTrigger value={PREVIEW_TAB.code}>코드</TabsTrigger>
                    </TabsList>
                    <p className='hidden min-w-0 items-center gap-2 px-4 font-mono text-2xs leading-normal text-muted-foreground sm:flex'>
                        <span className='truncate'>{doc.demo.fileName}</span>
                        <span aria-hidden='true'>·</span>
                        <span className='shrink-0'>{doc.demo.isClient ? 'CLIENT DEMO' : 'SERVER DEMO'}</span>
                    </p>
                </div>
                <TabsContent value={PREVIEW_TAB.demo} className='flex flex-1 flex-col'>
                    <div data-slot='component-doc-stage' data-state='ready' className='min-h-56 min-w-0 flex-1 bg-background p-4 sm:p-6'>
                        {ServerDemo ? <ServerDemo /> : <ComponentClientDemo slug={doc.slug} />}
                    </div>
                </TabsContent>
                <TabsContent value={PREVIEW_TAB.code} className='min-w-0'>
                    <CodeBlock code={doc.demo.source} language='tsx' filename={doc.demo.fileName} className='border-0' />
                </TabsContent>
            </Tabs>
        </ComponentDocSection>
    )
}
