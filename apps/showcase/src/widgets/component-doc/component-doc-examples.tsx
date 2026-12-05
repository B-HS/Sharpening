import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { FC } from 'react'
import type { ComponentDoc, ComponentDocGlobalPlacement } from '@entities/component-doc/component-doc.type'
import { SHOWCASE_LIST } from '@entities/showcase/showcase.constant'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'
import { ComponentDocSection } from '@widgets/component-doc/component-doc-section'

const GLOBAL_PLACEMENT_NOTE = {
    providers: '쇼케이스 전역 프로바이더(`shared/providers`)에 배치돼 모든 페이지에서 동작합니다.',
    header: '쇼케이스 상단 헤더(`ThemeBar`)에 배치돼 모든 페이지에서 동작합니다.',
} as const satisfies Record<ComponentDocGlobalPlacement, string>

type ComponentDocExamplesProps = {
    doc: ComponentDoc
}

export const ComponentDocExamples: FC<ComponentDocExamplesProps> = ({ doc }) => {
    const examples = doc.usage.examples.flatMap((example) => SHOWCASE_LIST.filter((showcase) => showcase.id === example.id))

    return (
        <ComponentDocSection
            section='examples'
            aside={<span className='font-mono text-2xs text-muted-foreground tabular-nums'>{examples.length}</span>}
            className='xl:col-span-4 4xl:col-span-6'>
            {doc.usage.globalPlacements.map((placement) => (
                <p key={placement} className='border-b border-border px-4 py-3 text-xs leading-relaxed text-foreground last:border-b-0'>
                    <ComponentDocRichText text={GLOBAL_PLACEMENT_NOTE[placement]} />
                </p>
            ))}
            {examples.length === 0 && !doc.usage.isUsedGlobally && (
                <p className='px-4 py-3 text-xs text-muted-foreground'>이 컴포넌트를 배치한 페이지 예시가 없습니다.</p>
            )}
            <ul className='flex flex-col'>
                {examples.map((showcase) => (
                    <li key={showcase.id} className='border-b border-border last:border-b-0'>
                        <Link
                            href={showcase.route}
                            className='flex items-center gap-3 px-4 py-2.5 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                            <span className='font-mono text-2xs leading-none text-muted-foreground tabular-nums'>{showcase.index}</span>
                            <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                                <span className='truncate text-xs leading-snug font-medium text-foreground'>{showcase.title}</span>
                                <span className='truncate text-2xs leading-snug text-muted-foreground'>{showcase.layoutType}</span>
                            </span>
                            <ArrowUpRight aria-hidden='true' className='block size-3.5 shrink-0 text-muted-foreground' />
                        </Link>
                    </li>
                ))}
            </ul>
        </ComponentDocSection>
    )
}
