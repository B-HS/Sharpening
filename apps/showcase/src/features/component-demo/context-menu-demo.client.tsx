'use client'

import { useState, type FC } from 'react'
import { ExternalLink, FileText, Link, Lock, Pencil, Trash2 } from 'lucide-react'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuTrigger } from '@shared/ui/context-menu'

const DOCUMENTS = [
    { name: '릴리스 노트 v0.3.md', size: '12KB', isLocked: false },
    { name: '배포 정책.pdf', size: '284KB', isLocked: true },
    { name: '장애 회고 2026-11.md', size: '31KB', isLocked: false },
] as const

export const ContextMenuDemo: FC = () => {
    const [lastAction, setLastAction] = useState<string | null>(null)

    return (
        <div className='flex max-w-xl flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>행 우클릭 · 길게 누르기 · 라벨 · 구분선 · 비활성 항목</p>
            <ul className='border border-border bg-card'>
                {DOCUMENTS.map(({ name, size, isLocked }) => (
                    <ContextMenu key={name}>
                        <ContextMenuTrigger asChild>
                            <li className='flex h-9 min-w-0 cursor-default items-center gap-2 border-b border-border px-3 text-xs leading-none last:border-b-0 data-[state=open]:bg-muted/60 [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                                <FileText className='text-muted-foreground' />
                                <span className='min-w-0 flex-1 truncate leading-normal text-foreground'>{name}</span>
                                {isLocked && (
                                    <>
                                        <Lock className='text-muted-foreground' />
                                        <span className='sr-only'>잠김</span>
                                    </>
                                )}
                                <span className='shrink-0 font-mono text-2xs text-muted-foreground tabular-nums'>{size}</span>
                            </li>
                        </ContextMenuTrigger>
                        <ContextMenuContent>
                            <ContextMenuLabel>문서 작업</ContextMenuLabel>
                            <ContextMenuItem onSelect={() => setLastAction(`${name} · 열기`)}>
                                <ExternalLink />
                                열기
                            </ContextMenuItem>
                            <ContextMenuItem disabled={isLocked} onSelect={() => setLastAction(`${name} · 이름 바꾸기`)}>
                                <Pencil />
                                이름 바꾸기
                            </ContextMenuItem>
                            <ContextMenuItem onSelect={() => setLastAction(`${name} · 공유 링크 복사`)}>
                                <Link />
                                공유 링크 복사
                            </ContextMenuItem>
                            <ContextMenuSeparator />
                            <ContextMenuItem
                                disabled={isLocked}
                                className='text-destructive focus:bg-destructive/15 focus:text-destructive'
                                onSelect={() => setLastAction(`${name} · 삭제`)}>
                                <Trash2 />
                                삭제
                            </ContextMenuItem>
                        </ContextMenuContent>
                    </ContextMenu>
                ))}
            </ul>
            <p className='min-w-0 text-xs text-muted-foreground'>
                마지막 작업 <span className='text-foreground'>{lastAction ?? '없음 · 문서 행을 우클릭하거나 길게 누르세요'}</span>
            </p>
        </div>
    )
}
