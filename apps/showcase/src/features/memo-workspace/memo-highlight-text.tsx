import type { FC } from 'react'
import { splitMemoText } from '@entities/memo/memo-search'

type MemoHighlightTextProps = {
    text: string
    query: string
}

export const MemoHighlightText: FC<MemoHighlightTextProps> = ({ text, query }) =>
    splitMemoText(text, query).map((part, index) =>
        part.isHit ? (
            <mark key={index} className='bg-signal/20 text-inherit'>
                {part.text}
            </mark>
        ) : (
            part.text
        ),
    )
