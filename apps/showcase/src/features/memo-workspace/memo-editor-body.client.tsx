'use client'

import { useState, type FC, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import type { Memo, MemoBlock, MemoBlockKind } from '@entities/memo/memo.type'
import {
    applyMemoBlockKind,
    duplicateMemoBlock,
    mergeMemoBlock,
    moveMemoBlock,
    readMemoMark,
    removeMemoBlock,
    resolveMemoDropIndex,
    splitMemoBlock,
    updateMemoBlock,
    type MemoBlockEdit,
} from '@entities/memo/memo-block'
import type { MemoBlockHandleAction } from '@features/memo-workspace/memo-block-handle.client'
import { MemoBlockRow } from '@features/memo-workspace/memo-block-row.client'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoTextField } from '@features/memo-workspace/memo-text-field.client'
import { MEMO_TITLE_ELEMENT_ID } from '@features/memo-workspace/memo-title-element-id.constant'

const TITLE_PLACEHOLDER = '제목'

const isWritable = (block: MemoBlock) => block.kind !== 'divider'

type MemoEditorBodyProps = {
    memo: Memo
    rowRefs: RefObject<Map<string, HTMLDivElement>>
}

export const MemoEditorBody: FC<MemoEditorBodyProps> = ({ memo, rowRefs }) => {
    const [drag, setDrag] = useState<{ blockId: string; targetIndex: number } | null>(null)

    const { activeBlockId, setActiveBlockId, updateBlocks, updateMemo } = useMemoStore()
    const { blocks } = memo

    const focusBlock = (blockId: string, caret: number) => {
        const field = rowRefs.current.get(blockId)?.querySelector('textarea')

        field?.focus()
        field?.setSelectionRange(caret, caret)
    }

    const applyEdit = ({ blocks: nextBlocks, focus }: MemoBlockEdit) => {
        flushSync(() => updateBlocks(nextBlocks))

        if (focus) focusBlock(focus.blockId, focus.caret)
    }

    const handleTextChange = (block: MemoBlock, text: string) => {
        const mark = block.kind === 'text' ? readMemoMark(text) : null
        const nextBlocks = updateMemoBlock(blocks, block.id, { text: mark?.text ?? text })

        if (mark) {
            applyEdit(applyMemoBlockKind(nextBlocks, block.id, mark.kind, crypto.randomUUID()))
            return
        }

        updateBlocks(nextBlocks)
    }

    const handleKindSelect = (blockId: string, kind: MemoBlockKind) =>
        applyEdit(applyMemoBlockKind(updateMemoBlock(blocks, blockId, { text: '' }), blockId, kind, crypto.randomUUID()))

    const handleMove = (blockId: string, step: number) => {
        const field = rowRefs.current.get(blockId)?.querySelector('textarea')
        const caret = field?.selectionStart ?? 0
        const hadFocus = field === document.activeElement

        flushSync(() => updateBlocks(moveMemoBlock(blocks, blockId, blocks.findIndex((block) => block.id === blockId) + step)))

        if (hadFocus) focusBlock(blockId, caret)
    }

    const handleLeave = (index: number, step: number) => {
        const target = step < 0 ? blocks.slice(0, index).findLast(isWritable) : blocks.slice(index + 1).find(isWritable)

        if (target) focusBlock(target.id, step < 0 ? target.text.length : 0)
    }

    const handleHandleAction = (blockId: string, action: MemoBlockHandleAction) => {
        switch (action) {
            case 'up':
                handleMove(blockId, -1)
                return
            case 'down':
                handleMove(blockId, 1)
                return
            case 'duplicate':
                updateBlocks(duplicateMemoBlock(blocks, blockId, crypto.randomUUID()))
                return
            case 'remove':
                setActiveBlockId(null)
                updateBlocks(removeMemoBlock(blocks, blockId))
        }
    }

    const handleDragMove = (blockId: string, clientY: number) => {
        const centers = blocks.map((block) => {
            const rect = rowRefs.current.get(block.id)?.getBoundingClientRect()

            return rect ? rect.top + rect.height / 2 : 0
        })
        const draggedIndex = blocks.findIndex((block) => block.id === blockId)

        setDrag({ blockId, targetIndex: resolveMemoDropIndex(centers, draggedIndex, clientY) })
    }

    const handleDragEnd = (isDropped: boolean) => {
        if (drag && isDropped) updateBlocks(moveMemoBlock(blocks, drag.blockId, drag.targetIndex))

        setDrag(null)
    }

    const readDropEdge = (index: number) => {
        const draggedIndex = blocks.findIndex((block) => block.id === drag?.blockId)

        if (!drag || drag.targetIndex !== index || draggedIndex === index) return null

        return draggedIndex > index ? 'before' : 'after'
    }

    return (
        <div data-slot='memo-editor-body' className='flex w-full max-w-4xl flex-col gap-4 px-4 py-4 md:px-8 md:py-6'>
            <div className='-ms-2 flex border-s border-transparent ps-1.75 text-xl leading-snug font-semibold tracking-tight has-[textarea:focus-visible]:border-ring md:text-2xl'>
                <MemoTextField
                    value={memo.title}
                    id={MEMO_TITLE_ELEMENT_ID}
                    aria-label='메모 제목'
                    placeholder={TITLE_PLACEHOLDER}
                    onChange={(event) => updateMemo(memo.id, { title: event.target.value.replaceAll('\n', ' ') })}
                    onKeyDown={(event) => {
                        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return

                        event.preventDefault()
                        handleLeave(-1, 1)
                    }}
                />
            </div>
            <div className='flex flex-col gap-1.5'>
                {blocks.map((block, index) => (
                    <MemoBlockRow
                        key={block.id}
                        ref={(element) => {
                            if (element) rowRefs.current.set(block.id, element)

                            return () => {
                                rowRefs.current.delete(block.id)
                            }
                        }}
                        block={block}
                        position={index + 1}
                        isActive={activeBlockId === block.id}
                        isFirst={index === 0}
                        isLast={index === blocks.length - 1}
                        dropEdge={readDropEdge(index)}
                        onFocus={() => setActiveBlockId(block.id)}
                        onTextChange={(text) => handleTextChange(block, text)}
                        onCheckedChange={(isChecked) => updateBlocks(updateMemoBlock(blocks, block.id, { isChecked }))}
                        onKindSelect={(kind) => handleKindSelect(block.id, kind)}
                        onSplit={(caret) => applyEdit(splitMemoBlock(blocks, block.id, caret, crypto.randomUUID()))}
                        onMerge={() => applyEdit(mergeMemoBlock(blocks, block.id))}
                        onLeave={(step) => handleLeave(index, step)}
                        onMove={(step) => handleMove(block.id, step)}
                        onHandleAction={(action) => handleHandleAction(block.id, action)}
                        onDragMove={(clientY) => handleDragMove(block.id, clientY)}
                        onDragEnd={handleDragEnd}
                    />
                ))}
            </div>
        </div>
    )
}
