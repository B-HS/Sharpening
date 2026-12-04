import type { FC } from 'react'
import { Typography } from '@shared/ui/typography'

const INLINE_CODE_DELIMITER = '`'

type ComponentDocRichTextProps = {
    text: string
}

export const ComponentDocRichText: FC<ComponentDocRichTextProps> = ({ text }) =>
    text.split(INLINE_CODE_DELIMITER).map((segment, position) =>
        position % 2 === 1 ? (
            <Typography key={`${position}-${segment}`} variant='code' className='box-decoration-clone py-0 wrap-anywhere'>
                {segment}
            </Typography>
        ) : (
            segment
        ),
    )
