'use client'

import { useState, type FC } from 'react'
import { ChevronDown, Copy, ExternalLink, MoreHorizontal, RotateCw, ScrollText, Trash2 } from 'lucide-react'
import { Button } from '@shared/ui/button'
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu'

const COLUMN_OPTIONS = [
    { id: 'region', label: '리전' },
    { id: 'commit', label: '커밋' },
    { id: 'duration', label: '빌드 시간' },
    { id: 'author', label: '작성자' },
] as const

const SORT_OPTIONS = [
    { value: 'newest', label: '최신순' },
    { value: 'oldest', label: '오래된순' },
    { value: 'duration', label: '빌드 시간순' },
] as const

type ColumnId = (typeof COLUMN_OPTIONS)[number]['id']

type SortValue = (typeof SORT_OPTIONS)[number]['value']

const INITIAL_VISIBLE_COLUMNS: Readonly<Record<ColumnId, boolean>> = { region: true, commit: true, duration: false, author: false }

export const DropdownMenuDemo: FC = () => {
    const [lastAction, setLastAction] = useState<string | null>(null)
    const [visibleColumns, setVisibleColumns] = useState(INITIAL_VISIBLE_COLUMNS)
    const [sortValue, setSortValue] = useState<SortValue>('newest')

    const visibleColumnLabels = COLUMN_OPTIONS.filter(({ id }) => visibleColumns[id]).map(({ label }) => label)

    const handleSortChange = (next: string) => {
        const matched = SORT_OPTIONS.find(({ value }) => value === next)
        if (matched) {
            setSortValue(matched.value)
        }
    }

    return (
        <div className='flex max-w-2xl flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>바 아이콘 트리거 · 아이콘 · 단축키 표시 · 비활성 · 파괴적 항목</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>api-gateway #128</span>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant='ghost' size='bar-icon' className='border-l border-border' aria-label='배포 작업'>
                                <MoreHorizontal />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                            <DropdownMenuLabel>배포 작업</DropdownMenuLabel>
                            <DropdownMenuGroup>
                                <DropdownMenuItem onSelect={() => setLastAction('배포 URL 열기')}>
                                    <ExternalLink />
                                    배포 URL 열기
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => setLastAction('커밋 해시 복사')}>
                                    <Copy />
                                    커밋 해시 복사
                                    <DropdownMenuShortcut>C</DropdownMenuShortcut>
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => setLastAction('빌드 로그 보기')}>
                                    <ScrollText />
                                    빌드 로그 보기
                                    <DropdownMenuShortcut>L</DropdownMenuShortcut>
                                </DropdownMenuItem>
                                <DropdownMenuItem disabled>
                                    <RotateCw />
                                    재배포
                                    <DropdownMenuShortcut>R</DropdownMenuShortcut>
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className='text-destructive focus:bg-destructive/15 focus:text-destructive'
                                onSelect={() => setLastAction('배포 기록 삭제')}>
                                <Trash2 />
                                배포 기록 삭제
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <p className='text-xs text-muted-foreground'>
                    마지막 작업 <span className='text-foreground'>{lastAction ?? '없음'}</span>
                </p>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>체크박스 · 라디오 그룹</p>
                <div className='flex flex-wrap items-center gap-3'>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant='outline'>
                                보기 옵션
                                <ChevronDown />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='start' className='w-52'>
                            <DropdownMenuLabel>표시할 열</DropdownMenuLabel>
                            {COLUMN_OPTIONS.map(({ id, label }) => (
                                <DropdownMenuCheckboxItem
                                    key={id}
                                    checked={visibleColumns[id]}
                                    onCheckedChange={(isChecked) => setVisibleColumns((previous) => ({ ...previous, [id]: isChecked === true }))}
                                    onSelect={(event) => event.preventDefault()}>
                                    {label}
                                </DropdownMenuCheckboxItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>정렬</DropdownMenuLabel>
                            <DropdownMenuRadioGroup value={sortValue} onValueChange={handleSortChange}>
                                {SORT_OPTIONS.map(({ value, label }) => (
                                    <DropdownMenuRadioItem key={value} value={value}>
                                        {label}
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <p className='min-w-0 text-xs text-muted-foreground'>
                        열 <span className='text-foreground'>{visibleColumnLabels.length > 0 ? visibleColumnLabels.join(', ') : '없음'}</span> · 정렬{' '}
                        <span className='text-foreground'>{SORT_OPTIONS.find(({ value }) => value === sortValue)?.label}</span>
                    </p>
                </div>
            </section>
        </div>
    )
}
