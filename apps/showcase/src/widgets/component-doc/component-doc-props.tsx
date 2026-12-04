import type { FC } from 'react'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { cn } from '@shared/lib/cn'
import { Badge } from '@shared/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'
import { ComponentDocSection } from '@widgets/component-doc/component-doc-section'

const PAIRED_TABLE_CELL_CLASS = 'xl:col-span-12 3xl:col-span-6'
const TRAILING_TABLE_CELL_CLASS = 'xl:col-span-8 4xl:col-span-6'
const FULL_ROW_CELL_CLASS = 'xl:col-span-12'
const SIDE_LIST_COLUMN_CLASS = 'xl:col-span-4 4xl:col-span-6'
const FULL_LIST_ROW_CLASS = 'xl:col-span-12 xl:flex-row'
const LIST_CELL_CLASS = 'flex min-w-0 flex-1 flex-col bg-card'
const CELL_HEAD_CLASS = 'flex flex-col gap-1.5 px-4 py-3'
const CELL_TITLE_CLASS = 'text-xs leading-none font-semibold text-foreground'
const CELL_NOTE_CLASS = 'text-2xs leading-relaxed text-muted-foreground'
const LIST_ROW_CLASS = 'border-b border-border px-4 py-2.5 last:border-b-0'
const EXPORT_KIND_LABEL = {
    component: '컴포넌트',
    variants: 'cva 변형 함수',
    function: '함수',
    type: '타입',
} as const
const PROP_ORIGIN_NOTE = {
    own: null,
    variant: null,
    override: '상속 prop · 기본값 변경',
} as const

type ComponentDocPropsProps = {
    doc: ComponentDoc
}

export const ComponentDocProps: FC<ComponentDocPropsProps> = ({ doc }) => {
    const componentExports = doc.exports.filter((entry) => entry.kind === 'component')
    const exportsWithProps = componentExports.filter((entry) => entry.props.length > 0)
    const exportsWithoutProps = componentExports.filter((entry) => entry.props.length === 0)
    const otherExports = doc.exports.filter((entry) => entry.kind !== 'component')
    const propCount = exportsWithProps.reduce((count, entry) => count + entry.props.length, 0)
    const hasLists = exportsWithoutProps.length > 0 || otherExports.length > 0
    const pairedTableCount = exportsWithProps.length - (exportsWithProps.length % 2)
    const hasTrailingTable = pairedTableCount < exportsWithProps.length
    const trailingTableCellClass = hasLists ? TRAILING_TABLE_CELL_CLASS : FULL_ROW_CELL_CLASS

    return (
        <ComponentDocSection
            section='props'
            aside={
                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>
                    export {componentExports.length} · props {propCount}
                </span>
            }
            className='xl:col-span-12'>
            <div className='grid flex-1 grid-cols-1 gap-px bg-border xl:grid-cols-12'>
                {exportsWithProps.map((entry, position) => (
                    <article
                        key={entry.name}
                        data-slot='component-doc-export'
                        data-export={entry.name}
                        className={cn(
                            'flex min-w-0 flex-col bg-card',
                            position < pairedTableCount ? PAIRED_TABLE_CELL_CLASS : trailingTableCellClass,
                        )}>
                        <div className={CELL_HEAD_CLASS}>
                            <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                                <h3 className={cn('font-mono', CELL_TITLE_CLASS)}>{entry.name}</h3>
                                {entry.aliasOf && (
                                    <Badge variant='outline'>
                                        <span className='font-mono'>{entry.aliasOf}</span> 별칭
                                    </Badge>
                                )}
                            </div>
                            {entry.inheritedPropsNote && (
                                <p className={CELL_NOTE_CLASS}>
                                    <ComponentDocRichText text={entry.inheritedPropsNote} />
                                </p>
                            )}
                        </div>
                        <div data-slot='component-doc-props-table' className='min-w-0 border-t border-border'>
                            <Table className='min-w-xl'>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Prop</TableHead>
                                        <TableHead>타입</TableHead>
                                        <TableHead>기본값</TableHead>
                                        <TableHead>필수</TableHead>
                                        <TableHead>설명</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {entry.props.map((prop) => (
                                        <TableRow key={prop.name}>
                                            <TableCell className='align-top'>
                                                <span className='font-mono font-medium'>{prop.name}</span>
                                                {PROP_ORIGIN_NOTE[prop.origin] && (
                                                    <span className='mt-1 block text-2xs text-muted-foreground'>{PROP_ORIGIN_NOTE[prop.origin]}</span>
                                                )}
                                            </TableCell>
                                            <TableCell className='max-w-72 min-w-40 align-top font-mono text-2xs leading-relaxed wrap-anywhere whitespace-normal'>
                                                {prop.type}
                                            </TableCell>
                                            <TableCell
                                                className={
                                                    prop.defaultValue === null
                                                        ? 'align-top font-mono text-2xs text-muted-foreground'
                                                        : 'align-top font-mono text-2xs'
                                                }>
                                                {prop.defaultValue ?? '-'}
                                            </TableCell>
                                            <TableCell
                                                className={
                                                    prop.isRequired ? 'align-top text-2xs font-medium' : 'align-top text-2xs text-muted-foreground'
                                                }>
                                                {prop.isRequired ? '필수' : '선택'}
                                            </TableCell>
                                            <TableCell className='min-w-56 align-top leading-relaxed whitespace-normal'>
                                                {prop.description === '' ? (
                                                    <span className='text-muted-foreground'>설명 준비 중</span>
                                                ) : (
                                                    <ComponentDocRichText text={prop.description} />
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </article>
                ))}
                {hasLists && (
                    <div
                        data-slot='component-doc-export-lists'
                        className={cn('flex min-w-0 flex-col gap-px bg-border', hasTrailingTable ? SIDE_LIST_COLUMN_CLASS : FULL_LIST_ROW_CLASS)}>
                        {exportsWithoutProps.length > 0 && (
                            <article data-slot='component-doc-export' data-export='without-props' className={LIST_CELL_CLASS}>
                                <div className={CELL_HEAD_CLASS}>
                                    <h3 className={CELL_TITLE_CLASS}>자체 props가 없는 컴포넌트</h3>
                                    <p className={CELL_NOTE_CLASS}>기반 요소나 프리미티브의 props만 그대로 받습니다.</p>
                                </div>
                                <ul className='flex flex-col border-t border-border'>
                                    {exportsWithoutProps.map((entry) => (
                                        <li key={entry.name} className={cn('flex flex-col gap-1.5', LIST_ROW_CLASS)}>
                                            <span className='font-mono text-xs leading-none font-medium text-foreground'>{entry.name}</span>
                                            {entry.inheritedPropsNote && (
                                                <span className={CELL_NOTE_CLASS}>
                                                    <ComponentDocRichText text={entry.inheritedPropsNote} />
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        )}
                        {otherExports.length > 0 && (
                            <article data-slot='component-doc-export' data-export='others' className={LIST_CELL_CLASS}>
                                <div className={CELL_HEAD_CLASS}>
                                    <h3 className={CELL_TITLE_CLASS}>그 밖의 export</h3>
                                    <p className={CELL_NOTE_CLASS}>컴포넌트가 아닌 값과 타입입니다.</p>
                                </div>
                                <ul className='flex flex-col border-t border-border'>
                                    {otherExports.map((entry) => (
                                        <li key={entry.name} className={cn('flex items-center justify-between gap-3', LIST_ROW_CLASS)}>
                                            <span className='min-w-0 truncate font-mono text-xs font-medium text-foreground'>{entry.name}</span>
                                            <Badge variant='outline'>{EXPORT_KIND_LABEL[entry.kind]}</Badge>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        )}
                    </div>
                )}
            </div>
        </ComponentDocSection>
    )
}
