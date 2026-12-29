import { describe, expect, test } from 'bun:test'
import { MEMO_FOLDERS, MEMO_LIST, MEMO_REVISIONS } from '@entities/memo/memo.constant'
import type { MemoBlock } from '@entities/memo/memo.type'
import {
    applyMemoBlockKind,
    indentMemoBlock,
    listMemoSlashKinds,
    mergeMemoBlock,
    moveMemoBlock,
    readMemoMark,
    readMemoSlashQuery,
    removeMemoBlock,
    resolveMemoDropIndex,
    splitMemoBlock,
} from '@entities/memo/memo-block'
import { diffMemoBlocks } from '@entities/memo/memo-diff'
import { resolveMemoLayout } from '@entities/memo/memo-layout'
import { searchMemos, splitMemoText } from '@entities/memo/memo-search'
import { clampSwipeOffset, isHorizontalSwipe, MEMO_SWIPE_ACTIONS_WIDTH_PX, shouldOpenSwipe } from '@entities/memo/memo-swipe'
import { createMemoTreeRows, listMemoFolderIds, resolveMemoTreeKey } from '@entities/memo/memo-tree'

const createBlock = (id: string, patch: Partial<MemoBlock> = {}): MemoBlock => ({ id, kind: 'text', text: id, indent: 0, ...patch })

const readIds = (blocks: readonly MemoBlock[]) => blocks.map((block) => block.id)

describe('메모 폴더 트리', () => {
    const rows = createMemoTreeRows(MEMO_FOLDERS, new Set(['work']))

    test('펼친 폴더의 바로 아래 폴더만 깊이와 차례를 붙여 이어 놓는다', () => {
        expect(rows.map((row) => [row.folder.id, row.depth, row.position, row.siblingCount])).toEqual([
            ['work', 0, 1, 3],
            ['work-web', 1, 1, 2],
            ['work-server', 1, 2, 2],
            ['home', 0, 2, 3],
            ['recipe', 0, 3, 3],
        ])
    })

    test('폴더를 고르면 그 아래 모든 폴더의 메모를 함께 센다', () => {
        expect(listMemoFolderIds(MEMO_FOLDERS, 'work')).toEqual(['work', 'work-web', 'work-server', 'work-server-cost'])
    })

    test('방향키로 줄을 옮기고 펼치고 접으며 끝에서는 움직이지 않는다', () => {
        expect(resolveMemoTreeKey(rows, 'work', 'ArrowDown')).toEqual({ type: 'focus', folderId: 'work-web' })
        expect(resolveMemoTreeKey(rows, 'work', 'ArrowUp')).toBeNull()
        expect(resolveMemoTreeKey(rows, 'work', 'ArrowRight')).toEqual({ type: 'focus', folderId: 'work-web' })
        expect(resolveMemoTreeKey(rows, 'work', 'ArrowLeft')).toEqual({ type: 'toggle', folderId: 'work' })
        expect(resolveMemoTreeKey(rows, 'home', 'ArrowRight')).toEqual({ type: 'toggle', folderId: 'home' })
        expect(resolveMemoTreeKey(rows, 'work-server', 'ArrowLeft')).toEqual({ type: 'focus', folderId: 'work' })
        expect(resolveMemoTreeKey(rows, 'recipe', 'ArrowRight')).toBeNull()
        expect(resolveMemoTreeKey(rows, 'recipe', 'Home')).toEqual({ type: 'focus', folderId: 'work' })
        expect(resolveMemoTreeKey(rows, 'work', 'End')).toEqual({ type: 'focus', folderId: 'recipe' })
    })
})

describe('메모 블록 편집', () => {
    test('글 가운데에서 나누면 뒤쪽 글이 새 줄로 가고 새 줄의 처음에 커서를 둔다', () => {
        const { blocks, focus } = splitMemoBlock([createBlock('a', { text: '앞뒤' })], 'a', 1, 'b')

        expect(blocks.map((block) => block.text)).toEqual(['앞', '뒤'])
        expect(focus).toEqual({ blockId: 'b', caret: 0 })
    })

    test('체크리스트는 이어지되 새 항목은 안 끝난 것으로 두고, 빈 항목에서 나누면 본문으로 돌아온다', () => {
        const checked = createBlock('a', { kind: 'check', isChecked: true, indent: 1 })
        const split = splitMemoBlock([checked], 'a', 1, 'b').blocks[1]

        expect(split).toEqual({ id: 'b', kind: 'check', text: '', indent: 1 })
        expect(splitMemoBlock([split], 'b', 0, 'c').blocks).toEqual([{ id: 'b', kind: 'text', text: '', indent: 0, isChecked: undefined }])
    })

    test('제목 다음 줄은 본문이다', () => {
        expect(splitMemoBlock([createBlock('a', { kind: 'heading' })], 'a', 1, 'b').blocks[1]?.kind).toBe('text')
    })

    test('줄 처음에서 지우면 먼저 본문으로, 다음에 앞줄과 합쳐지고 합친 자리에 커서를 둔다', () => {
        const blocks = [createBlock('a', { text: '앞' }), createBlock('b', { kind: 'quote', text: '뒤' })]
        const plain = mergeMemoBlock(blocks, 'b')

        expect(plain.blocks[1]?.kind).toBe('text')
        expect(mergeMemoBlock(plain.blocks, 'b')).toEqual({ blocks: [createBlock('a', { text: '앞뒤' })], focus: { blockId: 'a', caret: 1 } })
    })

    test('첫 줄에서는 아무것도 지우지 않고, 앞이 구분선이면 구분선만 지운다', () => {
        const divided = [createBlock('a', { kind: 'divider', text: '' }), createBlock('b')]

        expect(mergeMemoBlock([createBlock('a')], 'a').focus).toBeNull()
        expect(readIds(mergeMemoBlock(divided, 'b').blocks)).toEqual(['b'])
    })

    test('줄을 옮기고, 범위를 벗어난 자리로는 옮기지 않는다', () => {
        const blocks = [createBlock('a'), createBlock('b'), createBlock('c')]

        expect(readIds(moveMemoBlock(blocks, 'a', 2))).toEqual(['b', 'c', 'a'])
        expect(readIds(moveMemoBlock(blocks, 'c', 0))).toEqual(['c', 'a', 'b'])
        expect(moveMemoBlock(blocks, 'c', 3)).toBe(blocks)
        expect(moveMemoBlock(blocks, 'a', -1)).toBe(blocks)
    })

    test('끄는 줄을 빼고 가운데가 포인터보다 위에 있는 줄의 수가 놓을 자리다', () => {
        expect(resolveMemoDropIndex([10, 30, 50], 0, 5)).toBe(0)
        expect(resolveMemoDropIndex([10, 30, 50], 0, 40)).toBe(1)
        expect(resolveMemoDropIndex([10, 30, 50], 0, 60)).toBe(2)
        expect(resolveMemoDropIndex([10, 30, 50], 2, 20)).toBe(1)
    })

    test('들여쓰기는 0 과 4 사이에 머물고 마지막 한 줄은 지워도 빈 본문으로 남는다', () => {
        expect(indentMemoBlock([createBlock('a')], 'a', -1)[0]?.indent).toBe(0)
        expect(indentMemoBlock([createBlock('a', { indent: 4 })], 'a', 1)[0]?.indent).toBe(4)
        expect(removeMemoBlock([createBlock('a', { kind: 'heading' })], 'a')).toEqual([createBlock('a', { text: '' })])
    })

    test('구분선은 쓰던 줄 앞에 들어가고 쓰던 줄은 그대로 남는다', () => {
        const { blocks, focus } = applyMemoBlockKind([createBlock('a')], 'a', 'divider', 'line')

        expect(blocks.map((block) => block.kind)).toEqual(['divider', 'text'])
        expect(focus?.blockId).toBe('a')
    })

    test('줄 처음의 표식과 빗금을 읽는다', () => {
        expect(readMemoMark('# 할 일')).toEqual({ kind: 'heading', text: '할 일' })
        expect(readMemoMark('[] ')).toEqual({ kind: 'check', text: '' })
        expect(readMemoMark('---')).toEqual({ kind: 'divider', text: '' })
        expect(readMemoMark('#할 일')).toBeNull()
        expect(readMemoSlashQuery('/체크')).toBe('체크')
        expect(readMemoSlashQuery('/ 체크')).toBeNull()
        expect(readMemoSlashQuery('가/나')).toBeNull()
        expect(listMemoSlashKinds('체크').map(({ kind }) => kind)).toEqual(['check'])
        expect(listMemoSlashKinds('HEAD').map(({ kind }) => kind)).toEqual(['heading'])
        expect(listMemoSlashKinds('없음')).toEqual([])
    })
})

describe('메모 편집 이력 비교', () => {
    test('같은 줄은 그대로 두고 지운 줄을 더한 줄보다 먼저 보인다', () => {
        const before = [createBlock('a'), createBlock('b'), createBlock('c')]
        const after = [createBlock('a'), createBlock('x'), createBlock('c'), createBlock('d')]

        expect(diffMemoBlocks(before, after).map((row) => [row.kind, row.block.text])).toEqual([
            ['same', 'a'],
            ['removed', 'b'],
            ['added', 'x'],
            ['same', 'c'],
            ['added', 'd'],
        ])
    })

    test('끝냄 표시만 바뀌어도 바뀐 줄이고, 처음 쓴 글은 모두 더한 줄이다', () => {
        const check = createBlock('a', { kind: 'check' })

        expect(diffMemoBlocks([check], [{ ...check, isChecked: true }]).map((row) => row.kind)).toEqual(['removed', 'added'])
        expect(diffMemoBlocks([check], [{ ...check, isChecked: false }]).map((row) => row.kind)).toEqual(['same'])
        expect(diffMemoBlocks([], [check]).map((row) => row.kind)).toEqual(['added'])
    })

    test('예시 이력의 비교 줄은 React 키로 쓰는 종류와 블록 id 의 짝이 겹치지 않는다', () => {
        for (const [index, revision] of MEMO_REVISIONS.entries()) {
            const keys = diffMemoBlocks(MEMO_REVISIONS[index + 1]?.blocks ?? [], revision.blocks).map((row) => `${row.kind}-${row.block.id}`)

            expect(new Set(keys).size).toBe(keys.length)
        }
    })
})

describe('메모 찾기', () => {
    test('본문을 먼저 찾고 제목만 맞으면 첫 줄을 보이며, 낱말이 뒤에 있으면 앞을 줄인다', () => {
        const results = searchMemos(MEMO_LIST, '회의')

        expect(results.map(({ memo }) => memo.id)).toEqual(['weekly', 'review', 'search'])
        expect(results[0]?.snippet.startsWith('메모 앱의')).toBe(true)
        expect(searchMemos(MEMO_LIST, '이어 간다')[0]?.snippet.startsWith('…')).toBe(true)
    })

    test('빈 낱말은 모두 보이고 없는 낱말은 비어 있다', () => {
        expect(searchMemos(MEMO_LIST, '  ')).toHaveLength(MEMO_LIST.length)
        expect(searchMemos(MEMO_LIST, '없는낱말')).toEqual([])
    })

    test('찾은 낱말을 대소문자와 상관없이 모두 나누고 이으면 원문과 같다', () => {
        const parts = splitMemoText('API 와 api', 'api')

        expect(parts.filter((part) => part.isHit).map((part) => part.text)).toEqual(['API', 'api'])
        expect(parts.map((part) => part.text).join('')).toBe('API 와 api')
    })
})

describe('메모 칸 배치', () => {
    test('본문이 480px 아래로 줄기 전에 사이드바, 목록, 옆 칸의 차례로 접는다', () => {
        const widths = [1376, 1375, 1168, 1167, 848, 847, 768, 767]

        expect(widths.map((width) => resolveMemoLayout(width, true))).toEqual(['wide', 'rail', 'rail', 'focus', 'focus', 'single', 'single', 'phone'])
    })

    test('옆 칸이 없으면 그만큼 늦게 접는다', () => {
        expect([1056, 1055, 848, 847, 767].map((width) => resolveMemoLayout(width, false))).toEqual(['wide', 'rail', 'rail', 'single', 'phone'])
    })
})

describe('메모 줄 밀기', () => {
    test('세로로 더 많이 움직이면 밀기로 보지 않고, 미는 거리는 버튼 폭 안에 머문다', () => {
        expect(isHorizontalSwipe(-20, 6)).toBe(true)
        expect(isHorizontalSwipe(-20, 30)).toBe(false)
        expect(isHorizontalSwipe(-4, 0)).toBe(false)
        expect(clampSwipeOffset(0, -500)).toBe(-MEMO_SWIPE_ACTIONS_WIDTH_PX)
        expect(clampSwipeOffset(0, 40)).toBe(0)
    })

    test('버튼 폭의 40% 를 넘겨 밀면 열리고 같은 만큼 되밀면 닫힌다', () => {
        const threshold = MEMO_SWIPE_ACTIONS_WIDTH_PX * 0.4

        expect(shouldOpenSwipe(-threshold - 1, false)).toBe(true)
        expect(shouldOpenSwipe(-threshold + 1, false)).toBe(false)
        expect(shouldOpenSwipe(-(MEMO_SWIPE_ACTIONS_WIDTH_PX - threshold - 1), true)).toBe(false)
        expect(shouldOpenSwipe(-(MEMO_SWIPE_ACTIONS_WIDTH_PX - threshold + 1), true)).toBe(true)
    })
})
