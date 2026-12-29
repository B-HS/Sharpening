'use client'

import { ArrowDown, ArrowUp, IndentDecrease, IndentIncrease, Keyboard } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import type { MemoBlock, MemoBlockKind } from '@entities/memo/memo.type'
import { MEMO_MAX_INDENT } from '@entities/memo/memo.constant'
import { MEMO_BLOCK_KIND_ICON } from '@features/memo-workspace/memo-block-kind-icon.constant'
import { MemoIconCell } from '@features/memo-workspace/memo-icon-cell.client'
import { useKeyboardInset } from '@features/memo-workspace/use-keyboard-inset.client'
import { cn } from '@shared/lib/cn'

const TOOLBAR_LABEL = '글 도구'
const TOOLBAR_KINDS = [
    { kind: 'heading', label: '제목' },
    { kind: 'check', label: '체크리스트' },
    { kind: 'quote', label: '인용' },
] as const satisfies readonly { kind: MemoBlockKind; label: string }[]

type MemoBlockToolbarProps = {
    variant: 'top' | 'keyboard'
    block: MemoBlock | null
    isFirst: boolean
    isLast: boolean
    trailing?: ReactNode
    onKindToggle: (kind: MemoBlockKind) => void
    onIndent: (step: number) => void
    onMove: (step: number) => void
    onKeyboardClose?: () => void
}

export const MemoBlockToolbar: FC<MemoBlockToolbarProps> = ({
    variant,
    block,
    isFirst,
    isLast,
    trailing,
    onKindToggle,
    onIndent,
    onMove,
    onKeyboardClose,
}) => {
    const keyboardInset = useKeyboardInset()
    const isKeyboardBar = variant === 'keyboard'
    const isKeyboardOpen = isKeyboardBar && keyboardInset > 0
    const cellClass = cn('first:border-s-0', isKeyboardBar && 'w-auto flex-1')

    return (
        <div
            role='group'
            aria-label={TOOLBAR_LABEL}
            data-slot={isKeyboardBar ? 'memo-keyboard-bar' : 'memo-toolbar'}
            onMouseDown={(event) => event.preventDefault()}
            style={isKeyboardOpen ? { bottom: `${keyboardInset}px` } : undefined}
            className={cn(
                'flex shrink-0 items-stretch border-border',
                isKeyboardBar ? 'h-sub-bar border-t bg-card md:hidden' : 'h-9 border-b bg-muted/30 max-md:hidden',
                isKeyboardOpen && 'sticky z-20',
            )}>
            {TOOLBAR_KINDS.map(({ kind, label }) => {
                const Icon = MEMO_BLOCK_KIND_ICON[kind]

                return (
                    <MemoIconCell
                        key={kind}
                        label={label}
                        aria-pressed={block?.kind === kind}
                        disabled={block === null}
                        onClick={() => onKindToggle(kind)}
                        className={cellClass}>
                        <Icon />
                    </MemoIconCell>
                )
            })}
            <MemoIconCell label='내어쓰기' disabled={!block || block.indent === 0} onClick={() => onIndent(-1)} className={cellClass}>
                <IndentDecrease />
            </MemoIconCell>
            <MemoIconCell label='들여쓰기' disabled={!block || block.indent === MEMO_MAX_INDENT} onClick={() => onIndent(1)} className={cellClass}>
                <IndentIncrease />
            </MemoIconCell>
            <MemoIconCell label='줄 위로' disabled={!block || isFirst} onClick={() => onMove(-1)} className={cellClass}>
                <ArrowUp />
            </MemoIconCell>
            <MemoIconCell
                label='줄 아래로'
                disabled={!block || isLast}
                onClick={() => onMove(1)}
                className={cn(cellClass, !isKeyboardBar && 'border-e')}>
                <ArrowDown />
            </MemoIconCell>
            {onKeyboardClose && (
                <MemoIconCell label='키보드 닫기' onClick={onKeyboardClose} className={cellClass}>
                    <Keyboard />
                </MemoIconCell>
            )}
            {trailing}
        </div>
    )
}
