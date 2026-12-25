import Link from 'next/link'
import { Check } from 'lucide-react'
import type { FC } from 'react'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import { COMPONENT_CATALOG } from '@entities/component-doc/component-doc.constant'
import { SHOWCASE_LIST } from '@entities/showcase/showcase.constant'
import { cn } from '@shared/lib/cn'
import { Badge } from '@shared/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'

const INLINE_CODE_DELIMITER = '`'
const NAME_COLUMN_COUNT = 1
const TOTAL_COLUMN_COUNT = 1
const ALWAYS_VISIBLE_COLUMN_COUNT = NAME_COLUMN_COUNT + SHOWCASE_LIST.length + TOTAL_COLUMN_COUNT
const USAGE_TOTAL = COMPONENT_DOCS.reduce((total, doc) => total + doc.usage.examples.length, 0)
const ROW_HEAD_CLASS = 'h-auto py-2 text-xs font-normal tracking-normal text-foreground normal-case'

export const ExampleCoverageMatrix: FC = () => (
    <section aria-labelledby='example-coverage-heading' className='flex flex-col border-t border-border bg-card'>
        <div className='flex h-9 shrink-0 items-center justify-between gap-3 border-b border-border px-3'>
            <h2 id='example-coverage-heading' className='flex min-w-0 items-center gap-2 text-xs leading-none font-semibold text-foreground'>
                <span className='truncate leading-normal'>컴포넌트 사용 매트릭스</span>
                <span className='font-mono text-2xs font-normal text-muted-foreground tabular-nums'>
                    {COMPONENT_DOCS.length} × {SHOWCASE_LIST.length}
                </span>
            </h2>
            <span className='font-mono text-2xs text-muted-foreground tabular-nums'>사용 {USAGE_TOTAL}</span>
        </div>
        <Table className='md:table-fixed'>
            <TableHeader>
                <TableRow className='hover:bg-transparent'>
                    <TableHead scope='col' className='md:w-44'>
                        컴포넌트
                    </TableHead>
                    <TableHead scope='col' className='hidden 2xl:table-cell 2xl:w-[30%]'>
                        설명
                    </TableHead>
                    {SHOWCASE_LIST.map((showcase) => (
                        <TableHead key={showcase.id} scope='col' className='h-auto px-1 py-1.5 text-center normal-case sm:px-1.5'>
                            <span className='flex flex-col items-center gap-0.5'>
                                <span className='font-mono tabular-nums'>{showcase.index}</span>
                                <span className='sr-only'>{showcase.navLabel}</span>
                                <span aria-hidden='true' className='hidden lg:inline'>
                                    {showcase.navLabel}
                                </span>
                            </span>
                        </TableHead>
                    ))}
                    <TableHead scope='col' className='text-end md:w-16'>
                        사용
                    </TableHead>
                </TableRow>
            </TableHeader>
            {COMPONENT_CATALOG.map((category) => (
                <TableBody key={category.id}>
                    <TableRow className='border-y bg-muted/35 hover:bg-muted/35'>
                        <TableHead scope='rowgroup' colSpan={ALWAYS_VISIBLE_COLUMN_COUNT} className={ROW_HEAD_CLASS}>
                            <span className='flex items-center gap-2'>
                                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{category.index}</span>
                                <span className='font-semibold'>{category.title}</span>
                                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{category.docs.length}</span>
                            </span>
                        </TableHead>
                        <TableCell aria-hidden='true' className='hidden p-0 2xl:table-cell' />
                    </TableRow>
                    {category.docs.map((doc) => (
                        <TableRow key={doc.slug}>
                            <TableHead scope='row' className={ROW_HEAD_CLASS}>
                                <span className='flex items-center gap-2'>
                                    <Link href={`/components/${doc.slug}`} className='font-medium underline-offset-4 hover:underline'>
                                        {doc.name}
                                    </Link>
                                    {doc.usage.isUsedGlobally && <Badge variant='outline'>전역</Badge>}
                                </span>
                            </TableHead>
                            <TableCell className='hidden truncate text-muted-foreground 2xl:table-cell'>
                                {doc.content?.summary.replaceAll(INLINE_CODE_DELIMITER, '') ?? '문서 준비 중'}
                            </TableCell>
                            {SHOWCASE_LIST.map((showcase) =>
                                doc.usage.examples.some((example) => example.id === showcase.id) ? (
                                    <TableCell key={showcase.id} className='px-1 text-center sm:px-1.5'>
                                        <Check aria-hidden='true' className='mx-auto block size-3.5' />
                                        <span className='sr-only'>사용</span>
                                    </TableCell>
                                ) : (
                                    <TableCell key={showcase.id} className='px-1 text-center sm:px-1.5'>
                                        <span className='sr-only'>미사용</span>
                                    </TableCell>
                                ),
                            )}
                            <TableCell
                                className={cn(
                                    'text-end font-mono tabular-nums',
                                    doc.usage.examples.length === 0 ? 'text-muted-foreground' : 'text-foreground',
                                )}>
                                {doc.usage.examples.length}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            ))}
        </Table>
    </section>
)
