'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, type FC } from 'react'
import { Search, X } from 'lucide-react'
import type { ComponentDoc, ComponentDocCategory } from '@entities/component-doc/component-doc.type'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'
import { Input } from '@shared/ui/input'
import { InputGroup, InputGroupAddon } from '@shared/ui/input-group'
import { ScrollArea } from '@shared/ui/scroll-area'
import { SidebarNavItem } from '@shared/ui/sidebar'

const COMPONENTS_ROUTE = '/components'
const SCROLL_VIEWPORT_SELECTOR = "[data-slot='scroll-area-viewport']"
const CURRENT_ITEM_SELECTOR = "[aria-current='page']"
const SEARCH_SEPARATOR_PATTERN = /[\s-]+/g

const normalizeSearchText = (value: string) => value.toLowerCase().replace(SEARCH_SEPARATOR_PATTERN, '')

type ComponentDocNavProps = {
    groups: readonly (ComponentDocCategory & { items: readonly Pick<ComponentDoc, 'slug' | 'name'>[] })[]
    currentSlug?: string
    onNavigate?: () => void
}

export const ComponentDocNav: FC<ComponentDocNavProps> = ({ groups, currentSlug, onNavigate }) => {
    const listRef = useRef<HTMLDivElement>(null)
    const [query, setQuery] = useState('')

    const normalizedQuery = normalizeSearchText(query)
    const isFiltering = normalizedQuery !== ''
    const visibleGroups = groups
        .map((group) => ({
            ...group,
            items: group.items.filter(
                (item) => normalizeSearchText(item.name).includes(normalizedQuery) || normalizeSearchText(item.slug).includes(normalizedQuery),
            ),
        }))
        .filter((group) => group.items.length > 0)
    const totalCount = groups.reduce((count, group) => count + group.items.length, 0)
    const visibleCount = visibleGroups.reduce((count, group) => count + group.items.length, 0)

    const headingIdPrefix = useId()

    useEffect(() => {
        const viewport = listRef.current?.closest<HTMLElement>(SCROLL_VIEWPORT_SELECTOR)
        const currentItem = listRef.current?.querySelector<HTMLElement>(CURRENT_ITEM_SELECTOR)

        if (!viewport || !currentItem) {
            return
        }

        const viewportRect = viewport.getBoundingClientRect()
        const itemRect = currentItem.getBoundingClientRect()

        if (itemRect.top >= viewportRect.top && itemRect.bottom <= viewportRect.bottom) {
            return
        }

        viewport.scrollTop += itemRect.top - viewportRect.top - (viewport.clientHeight - itemRect.height) / 2
    }, [currentSlug, isFiltering])

    return (
        <div data-slot='component-doc-nav' className='flex min-h-0 flex-1 flex-col'>
            <InputGroup className='h-9 shrink-0 rounded-none border-0 border-b border-sidebar-border focus-within:border-sidebar-border has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-ring has-[input:focus-visible]:ring-inset'>
                <InputGroupAddon className='bg-transparent'>
                    <Search aria-hidden='true' />
                </InputGroupAddon>
                <Input
                    type='search'
                    aria-label='컴포넌트 이름 검색'
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder='이름으로 찾기'
                    autoComplete='off'
                    className='rounded-none [&::-webkit-search-cancel-button]:appearance-none'
                />
                <InputGroupAddon
                    aria-live='polite'
                    className={cn('border-s bg-transparent font-mono tabular-nums', visibleCount > 0 && 'text-foreground')}>
                    {visibleCount}/{totalCount}
                </InputGroupAddon>
                {query !== '' && (
                    <Button
                        variant='ghost'
                        size='bar-icon'
                        aria-label='검색어 지우기'
                        onClick={() => setQuery('')}
                        className='w-9 border-s border-sidebar-border'>
                        <X />
                    </Button>
                )}
            </InputGroup>

            <ScrollArea className='min-h-0 flex-1'>
                <div ref={listRef} className='flex flex-col'>
                    {visibleGroups.map((group) => (
                        <div
                            key={group.id}
                            role='group'
                            aria-labelledby={`${headingIdPrefix}-${group.id}`}
                            className='border-b border-sidebar-border last:border-b-0'>
                            <p id={`${headingIdPrefix}-${group.id}`} className='sp-micro-label flex h-8 items-center justify-between gap-2 px-3'>
                                <span className='truncate'>{group.title}</span>
                                <span className='font-mono tabular-nums'>{group.items.length}</span>
                            </p>
                            <ul>
                                {group.items.map((item) => (
                                    <li key={item.slug}>
                                        <SidebarNavItem asChild isActive={item.slug === currentSlug} onClick={onNavigate}>
                                            <Link href={`${COMPONENTS_ROUTE}/${item.slug}`}>{item.name}</Link>
                                        </SidebarNavItem>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    {visibleCount === 0 && (
                        <Empty
                            title='일치하는 컴포넌트가 없습니다'
                            description='이름의 일부나 다른 철자로 다시 찾아보세요.'
                            action={
                                <Button variant='outline' size='sm' onClick={() => setQuery('')}>
                                    검색 초기화
                                </Button>
                            }
                            className='bg-transparent'
                        />
                    )}
                </div>
            </ScrollArea>
        </div>
    )
}
