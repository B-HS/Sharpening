import { FileClock } from 'lucide-react'
import type { FC } from 'react'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { Empty } from '@shared/ui/empty'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'
import { ComponentDocSection } from '@widgets/component-doc/component-doc-section'

const NOTE_INDEX_LENGTH = 2

type ComponentDocGuideProps = {
    doc: ComponentDoc
}

export const ComponentDocGuide: FC<ComponentDocGuideProps> = ({ doc }) => {
    if (!doc.content) {
        return (
            <ComponentDocSection section='description' className='xl:col-span-12 4xl:col-span-3'>
                <Empty
                    icon={<FileClock className='size-6' />}
                    title='문서 내용을 준비하고 있습니다'
                    description='설명, 사용 지침, 접근성 안내는 작성되는 대로 이 자리에 표시됩니다.'
                    className='flex-1'
                />
            </ComponentDocSection>
        )
    }

    const noteSections = [
        {
            section: 'usage',
            notes: doc.content.usageNotes,
            emptyText: '별도 사용 지침이 없습니다.',
        },
        {
            section: 'accessibility',
            notes: doc.content.accessibility,
            emptyText: '키보드 · 스크린리더와 관련한 별도 안내가 없습니다.',
        },
    ] as const

    return (
        <>
            <ComponentDocSection section='description' className='xl:col-span-12 3xl:col-span-4 4xl:col-span-3'>
                <div className='p-4 sm:p-5 xl:columns-2 xl:gap-8 3xl:columns-1'>
                    {doc.content.description.map((paragraph) => (
                        <p key={paragraph} className='mb-3 max-w-3xl break-inside-avoid text-sm leading-6 text-foreground last:mb-0'>
                            <ComponentDocRichText text={paragraph} />
                        </p>
                    ))}
                </div>
            </ComponentDocSection>
            {noteSections.map(({ section, notes, emptyText }) => (
                <ComponentDocSection
                    key={section}
                    section={section}
                    aside={<span className='font-mono text-2xs text-muted-foreground tabular-nums'>{notes.length}</span>}
                    className='xl:col-span-6 3xl:col-span-4 4xl:col-span-6'>
                    {notes.length === 0 && <p className='p-4 text-xs text-muted-foreground'>{emptyText}</p>}
                    <ol className='flex flex-col'>
                        {notes.map((note, position) => (
                            <li key={note} className='flex items-start gap-3 border-b border-border px-4 py-3 last:border-b-0'>
                                <span className='pt-0.5 font-mono text-2xs leading-relaxed text-muted-foreground tabular-nums'>
                                    {String(position + 1).padStart(NOTE_INDEX_LENGTH, '0')}
                                </span>
                                <p className='min-w-0 text-xs leading-relaxed text-foreground'>
                                    <ComponentDocRichText text={note} />
                                </p>
                            </li>
                        ))}
                    </ol>
                </ComponentDocSection>
            ))}
        </>
    )
}
