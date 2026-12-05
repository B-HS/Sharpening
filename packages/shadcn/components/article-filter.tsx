'use client'

import { useState, type FC, type FormEvent } from 'react'
import { Check, ChevronsUpDown, Plus, Search, X } from 'lucide-react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import { Badge } from './badge'
import { Button } from './button'
import { Input } from './input'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { VirtualScroll } from './virtual-scroll'

export type ArticleCategoryOption = {
    id: string
    label: string
    count?: number
}

export type ArticleTagOption = {
    id: string
    label: string
}

export type ArticleFilterProps = {
    categories: readonly ArticleCategoryOption[]
    selectedCategoryId?: string | null
    onCategoryChange?: (categoryId: string | null) => void
    tags?: readonly ArticleTagOption[]
    selectedTagIds?: readonly string[]
    onTagsChange?: (tagIds: string[]) => void
    onCreateTag?: (label: string) => void
    keyword?: string
    onKeywordChange?: (keyword: string) => void
    onSearch?: (keyword: string) => void
    tagFilterLabel?: string
    className?: string
}

export const ArticleFilter: FC<ArticleFilterProps> = ({
    categories,
    selectedCategoryId = null,
    onCategoryChange,
    tags = [],
    selectedTagIds = [],
    onTagsChange,
    onCreateTag,
    keyword = '',
    onKeywordChange,
    onSearch,
    tagFilterLabel = '태그 필터',
    className,
}) => {
    const [isTagOpen, setIsTagOpen] = useState(false)
    const [tagQuery, setTagQuery] = useState('')

    const normalizedTagQuery = tagQuery.trim().toLowerCase()
    const filteredTags = tags.filter((tag) => tag.label.toLowerCase().includes(normalizedTagQuery))
    const hasExactTag = tags.some((tag) => tag.label.toLowerCase() === normalizedTagQuery)
    const canCreateTag = Boolean(onCreateTag && tagQuery.trim() && !hasExactTag)

    const handleCategorySelect = (categoryId: string) => {
        if (!onCategoryChange) {
            return
        }

        onCategoryChange(selectedCategoryId === categoryId ? null : categoryId)
    }

    const handleToggleTag = (tagId: string) => {
        if (!onTagsChange) {
            return
        }

        if (selectedTagIds.includes(tagId)) {
            onTagsChange(selectedTagIds.filter((id) => id !== tagId))
            return
        }

        onTagsChange([...selectedTagIds, tagId])
    }

    const handleCreateTag = () => {
        const trimmed = tagQuery.trim()
        if (!trimmed || !onCreateTag) {
            return
        }

        onCreateTag(trimmed)
        setTagQuery('')
    }

    const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSearch?.(keyword.trim())
    }

    const selectedTags = tags.filter((tag) => selectedTagIds.includes(tag.id))

    return (
        <div data-slot='article-filter' className={cn('flex flex-col border-b border-border bg-card', className)}>
            <div className='flex flex-col justify-between border-b border-border lg:flex-row lg:items-stretch'>
                <VirtualScroll
                    orientation='horizontal'
                    alwaysVisible={false}
                    className='min-w-0 flex-1'
                    viewportClassName='flex h-9 items-stretch lg:h-full'>
                    <nav aria-label='카테고리 필터' className='flex h-full items-stretch gap-0'>
                        <button
                            type='button'
                            onClick={() => onCategoryChange?.(null)}
                            className={cn(
                                'inline-flex h-full shrink-0 items-center gap-1.5 border-e border-border px-3 text-xs leading-none font-medium transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
                                selectedCategoryId === null
                                    ? 'bg-foreground text-background'
                                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                            )}>
                            <span>전체</span>
                        </button>
                        {categories.map((category) => {
                            const isActive = selectedCategoryId === category.id
                            return (
                                <button
                                    key={category.id}
                                    type='button'
                                    onClick={() => handleCategorySelect(category.id)}
                                    className={cn(
                                        'inline-flex h-full shrink-0 items-center gap-1.5 border-e border-border px-3 text-xs leading-none font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
                                        isActive ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                                    )}>
                                    <span>{category.label}</span>
                                    {typeof category.count === 'number' && (
                                        <span
                                            className={cn(
                                                'font-mono text-3xs tabular-nums opacity-70',
                                                category.count === 0 && !isActive && 'text-muted-foreground',
                                            )}>
                                            {category.count}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </nav>
                </VirtualScroll>

                <div className='flex flex-wrap items-center gap-2 border-t border-border p-2 lg:flex-nowrap lg:border-t-0 lg:border-s lg:border-border lg:p-1'>
                    {tags.length > 0 && (
                        <Popover open={isTagOpen} onOpenChange={setIsTagOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    type='button'
                                    variant='outline'
                                    size='default'
                                    role='combobox'
                                    aria-expanded={isTagOpen}
                                    aria-label={tagFilterLabel}
                                    className='min-w-32 justify-between'>
                                    <span className='truncate'>{selectedTags.length > 0 ? `태그 (${selectedTags.length})` : tagFilterLabel}</span>
                                    <ChevronsUpDown className='size-3.5 text-muted-foreground' />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align='end' className='w-64 p-0'>
                                <div className='border-b border-border p-2'>
                                    <Input
                                        value={tagQuery}
                                        onChange={(event) => setTagQuery(event.target.value)}
                                        placeholder='태그 검색 또는 추가...'
                                        aria-label='태그 검색'
                                    />
                                </div>
                                <div className='max-h-52 overflow-y-auto p-1'>
                                    {canCreateTag && (
                                        <button
                                            type='button'
                                            onClick={handleCreateTag}
                                            className='flex h-7 w-full items-center gap-2 rounded-[var(--sp-radius-control)] px-2 text-start text-xs leading-none text-signal transition-colors hover:bg-muted [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                                            <Plus />
                                            <span>&quot;{tagQuery.trim()}&quot; 태그 추가</span>
                                        </button>
                                    )}
                                    {filteredTags.length === 0 ? (
                                        <p className='px-2 py-4 text-center text-2xs text-muted-foreground'>일치하는 태그가 없습니다.</p>
                                    ) : (
                                        filteredTags.map((tag) => {
                                            const isChecked = selectedTagIds.includes(tag.id)
                                            return (
                                                <button
                                                    key={tag.id}
                                                    type='button'
                                                    onClick={() => handleToggleTag(tag.id)}
                                                    className='flex h-7 w-full items-center justify-between gap-2 rounded-[var(--sp-radius-control)] px-2 text-start text-xs leading-none text-foreground transition-colors hover:bg-muted [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                                                    <span>#{tag.label}</span>
                                                    <Check className={isChecked ? 'opacity-100' : 'opacity-0'} />
                                                </button>
                                            )
                                        })
                                    )}
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}

                    <form role='search' onSubmit={handleSearchSubmit} className='flex flex-1 items-center gap-1.5 lg:flex-initial'>
                        <div className='relative flex-1 lg:w-48'>
                            <Search
                                className='pointer-events-none absolute inset-s-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
                                aria-hidden='true'
                            />
                            <Input
                                value={keyword}
                                onChange={(event) => onKeywordChange?.(event.target.value)}
                                placeholder='제목·태그 검색...'
                                aria-label='게시글 검색'
                                className='ps-8'
                            />
                        </div>
                        <Button type='submit' variant='outline' size='default'>
                            검색
                        </Button>
                    </form>
                </div>
            </div>

            {selectedTags.length > 0 && (
                <div className='flex flex-wrap items-center gap-1.5 bg-muted/20 px-3 py-2 pointer-coarse:gap-y-6'>
                    <span className='sp-eyebrow me-1'>ACTIVE TAGS</span>
                    {selectedTags.map((tag) => (
                        <Badge key={tag.id} variant='secondary' className='gap-1 pe-1'>
                            <span>#{tag.label}</span>
                            <button
                                type='button'
                                aria-label={`${tag.label} 태그 제거`}
                                onClick={() => handleToggleTag(tag.id)}
                                className={`relative inline-flex size-3.5 items-center justify-center text-muted-foreground hover:text-foreground ${COARSE_POINTER_TOUCH_TARGET}`}>
                                <X className='size-2.5' />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    )
}
