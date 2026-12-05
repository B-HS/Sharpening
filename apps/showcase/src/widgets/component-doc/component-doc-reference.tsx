import type { FC } from 'react'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'
import { Typography } from '@shared/ui/typography'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'
import { ComponentDocSection } from '@widgets/component-doc/component-doc-section'

const VARIANT_SOURCE_LABEL = {
    cva: 'cva',
    union: '리터럴 유니온',
} as const
const CHIP_LIST_CLASS = 'flex flex-wrap gap-1'
const HALF_ROW_CELL_CLASS = 'xl:col-span-12 2xl:col-span-6'

type ComponentDocReferenceProps = {
    doc: ComponentDoc
}

export const ComponentDocReference: FC<ComponentDocReferenceProps> = ({ doc }) => {
    const hasVariants = doc.variants.length > 0
    const slotExports = doc.exports.filter((entry) => entry.dataSlots.length > 0)

    return (
        <>
            {hasVariants && (
                <ComponentDocSection
                    section='variants'
                    aside={<span className='font-mono text-2xs text-muted-foreground tabular-nums'>{doc.variants.length}</span>}
                    className={HALF_ROW_CELL_CLASS}>
                    <Table className='min-w-lg'>
                        <TableHeader>
                            <TableRow>
                                <TableHead>대상</TableHead>
                                <TableHead>값</TableHead>
                                <TableHead>기본값</TableHead>
                                <TableHead>정의</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {doc.variants.map((variant) => (
                                <TableRow key={`${variant.exportName}.${variant.prop}`}>
                                    <TableCell className='align-top font-mono font-medium'>
                                        {variant.exportName}.{variant.prop}
                                    </TableCell>
                                    <TableCell className='min-w-56 align-top whitespace-normal'>
                                        <div className={CHIP_LIST_CLASS}>
                                            {variant.values.map((value) => (
                                                <Typography key={value} variant='code' className='py-0'>
                                                    {value}
                                                </Typography>
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell
                                        className={
                                            variant.defaultValue === null
                                                ? 'align-top font-mono text-2xs text-muted-foreground'
                                                : 'align-top font-mono text-2xs'
                                        }>
                                        {variant.defaultValue ?? '-'}
                                    </TableCell>
                                    <TableCell className='align-top text-2xs text-muted-foreground'>
                                        {VARIANT_SOURCE_LABEL[variant.source]}
                                        {variant.cvaName && <span className='ms-1 font-mono text-foreground'>{variant.cvaName}</span>}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ComponentDocSection>
            )}
            <ComponentDocSection section='slots' className={hasVariants ? HALF_ROW_CELL_CLASS : 'xl:col-span-12'}>
                <div className='flex flex-col gap-1.5 border-b border-border px-4 py-3'>
                    <p className='sp-micro-label'>순수 CSS 대응 · @sharpening/css</p>
                    <p className='text-xs leading-relaxed text-foreground'>
                        <ComponentDocRichText text={doc.cssEquivalent} />
                    </p>
                </div>
                {slotExports.length === 0 ? (
                    <p className='px-4 py-3 text-xs text-muted-foreground'>
                        <ComponentDocRichText text='이 컴포넌트는 `data-slot` 속성을 직접 붙이지 않습니다.' />
                    </p>
                ) : (
                    <Table className='min-w-sm'>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Export</TableHead>
                                <TableHead>data-slot</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {slotExports.map((entry) => (
                                <TableRow key={entry.name}>
                                    <TableCell className='align-top font-mono font-medium'>{entry.name}</TableCell>
                                    <TableCell className='align-top whitespace-normal'>
                                        <div className={CHIP_LIST_CLASS}>
                                            {entry.dataSlots.map((slot) => (
                                                <Typography key={slot} variant='code' className='py-0'>
                                                    {slot}
                                                </Typography>
                                            ))}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </ComponentDocSection>
        </>
    )
}
