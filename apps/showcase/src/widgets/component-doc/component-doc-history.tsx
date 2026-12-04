import type { FC } from 'react'
import type { ComponentDoc, ComponentDocChange } from '@entities/component-doc/component-doc.type'
import { Badge } from '@shared/ui/badge'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'
import { ComponentDocSection } from '@widgets/component-doc/component-doc-section'

const UNRELEASED_DATE_LABEL = '릴리스 전'

type ComponentDocHistoryProps = {
    doc: ComponentDoc
}

type ReleaseGroup = Pick<ComponentDocChange, 'version' | 'date'> & {
    changes: readonly ComponentDocChange[]
}

export const ComponentDocHistory: FC<ComponentDocHistoryProps> = ({ doc }) => {
    const releases = doc.history.reduce<readonly ReleaseGroup[]>((groups, change) => {
        const current = groups.at(-1)

        if (current && current.version === change.version) {
            return [...groups.slice(0, -1), { ...current, changes: [...current.changes, change] }]
        }

        return [...groups, { version: change.version, date: change.date, changes: [change] }]
    }, [])

    return (
        <ComponentDocSection
            section='history'
            aside={<span className='font-mono text-2xs text-muted-foreground tabular-nums'>{doc.history.length}</span>}
            className='xl:col-span-8 4xl:col-span-6'>
            {releases.length === 0 && <p className='px-4 py-3 text-xs text-muted-foreground'>변경 이력에 기록된 항목이 없습니다.</p>}
            {releases.map((release) => (
                <section key={release.version} data-slot='component-doc-release' className='border-b border-border last:border-b-0'>
                    <h3 className='flex h-8 items-center justify-between gap-3 border-b border-border bg-muted/35 px-4 font-mono text-2xs leading-none tabular-nums'>
                        <span className='font-semibold text-foreground'>{release.version}</span>
                        <span className='font-normal text-muted-foreground'>{release.date ?? UNRELEASED_DATE_LABEL}</span>
                    </h3>
                    <ul className='flex flex-col'>
                        {release.changes.map((change) => (
                            <li key={change.text} className='flex items-start gap-3 border-b border-border px-4 py-3 last:border-b-0'>
                                <Badge variant='outline' className='shrink-0'>
                                    {change.category}
                                </Badge>
                                <p className='min-w-0 text-xs leading-relaxed wrap-anywhere text-foreground'>
                                    <ComponentDocRichText text={change.text} />
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </ComponentDocSection>
    )
}
