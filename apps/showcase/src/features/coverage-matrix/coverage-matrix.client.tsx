'use client'

import { useState, type ChangeEvent, type FC } from 'react'
import Link from 'next/link'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@shared/ui/card'
import { Empty } from '@shared/ui/empty'
import { Input } from '@shared/ui/input'

type CoverageMatrixProps = {
    items: readonly (Pick<ComponentDoc, 'slug' | 'name'> & {
        categoryTitle: string
        usageLabel: string
    })[]
}

export const CoverageMatrix: FC<CoverageMatrixProps> = ({ items }) => {
    const [filterQuery, setFilterQuery] = useState('')

    const normalizedQuery = filterQuery.trim().toLowerCase()
    const filtered = normalizedQuery
        ? items.filter(
              (item) =>
                  item.name.toLowerCase().includes(normalizedQuery) ||
                  item.slug.toLowerCase().includes(normalizedQuery) ||
                  item.categoryTitle.toLowerCase().includes(normalizedQuery) ||
                  item.usageLabel.toLowerCase().includes(normalizedQuery),
          )
        : items

    return (
        <section className='flex flex-col gap-3'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
                <div>
                    <h2 className='text-sm font-semibold text-foreground'>
                        {items.length}종 컴포넌트 커버리지 매트릭스{' '}
                        <span className='font-mono text-2xs text-muted-foreground tabular-nums'>
                            ({filtered.length}/{items.length})
                        </span>
                    </h2>
                    <p className='text-xs text-muted-foreground'>각 항목의 문서 버튼은 해당 컴포넌트의 문서 페이지로 이동합니다.</p>
                </div>
                <Input
                    type='search'
                    aria-label='컴포넌트 검색'
                    value={filterQuery}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => setFilterQuery(event.target.value)}
                    placeholder='컴포넌트명 또는 카테고리 검색...'
                    className='w-64'
                />
            </div>

            {filtered.length === 0 ? (
                <Empty
                    title='일치하는 컴포넌트가 없습니다'
                    description='다른 컴포넌트명, 카테고리, 페이지 예시 이름으로 검색해 보세요.'
                    action={
                        <Button variant='outline' size='sm' onClick={() => setFilterQuery('')}>
                            검색 초기화
                        </Button>
                    }
                    className='border border-border'
                />
            ) : (
                <div className='grid grid-cols-1 border-t border-l border-border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-6'>
                    {filtered.map((item) => (
                        <Card key={item.slug} className='justify-between border-0 border-r border-b border-border p-0'>
                            <CardHeader className='flex-row items-center justify-between gap-2 border-b-0 p-3'>
                                <CardTitle className='min-w-0 truncate text-xs'>{item.name}</CardTitle>
                                <Badge variant='outline'>{item.categoryTitle}</Badge>
                            </CardHeader>
                            <CardContent className='flex h-8 items-stretch justify-between border-t border-border bg-muted/20 p-0 pl-3'>
                                <CardDescription className='flex min-w-0 items-center font-mono text-2xs leading-none'>
                                    <span className='truncate leading-normal'>{item.usageLabel}</span>
                                </CardDescription>
                                <Button asChild size='bar-sm' variant='ghost' className='border-l border-border'>
                                    <Link href={`/components/${item.slug}`}>문서</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </section>
    )
}
