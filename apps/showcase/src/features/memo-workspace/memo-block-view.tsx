import type { FC } from 'react'
import type { MemoBlock } from '@entities/memo/memo.type'
import { MemoBlockFrame } from '@features/memo-workspace/memo-block-frame'

const INDENT_PX = 24

type MemoBlockViewProps = {
    block: MemoBlock
}

export const MemoBlockView: FC<MemoBlockViewProps> = ({ block }) => {
    const TextTag = block.kind === 'heading' ? 'h4' : 'p'

    return (
        <div style={{ paddingInlineStart: `${block.indent * INDENT_PX}px` }}>
            <MemoBlockFrame block={block}>
                <TextTag className='min-w-0 flex-1 whitespace-pre-wrap'>{block.text}</TextTag>
            </MemoBlockFrame>
        </div>
    )
}
