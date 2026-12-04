'use client'

import { useEffect, useRef, useState, type FC } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'

const COPY_RESET_MS = 1600

type CodeBlockCopyProps = {
    code: string
}

export const CodeBlockCopy: FC<CodeBlockCopyProps> = ({ code }) => {
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [isCopied, setIsCopied] = useState(false)

    const handleCopy = async () => {
        if (typeof navigator === 'undefined' || !navigator.clipboard) {
            return
        }

        try {
            await navigator.clipboard.writeText(code)
            setIsCopied(true)
            toast.success('코드를 클립보드에 복사했습니다.')

            if (timerRef.current) {
                clearTimeout(timerRef.current)
            }

            timerRef.current = setTimeout(() => {
                setIsCopied(false)
            }, COPY_RESET_MS)
        } catch {
            setIsCopied(false)
            toast.error('클립보드 복사에 실패했습니다.')
        }
    }

    useEffect(
        () => () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current)
            }
        },
        [],
    )

    return (
        <button
            type='button'
            onClick={() => void handleCopy()}
            aria-label={isCopied ? '코드 복사 완료' : '코드 복사'}
            className='inline-flex h-6 items-center gap-1 rounded-[var(--sp-radius-control)] px-1.5 text-2xs leading-none font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0'>
            {isCopied ? <Check className='text-success' /> : <Copy />}
            <span>{isCopied ? '복사됨' : '복사'}</span>
        </button>
    )
}
