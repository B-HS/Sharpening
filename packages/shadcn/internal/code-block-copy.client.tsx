'use client'

import { useEffect, useRef, useState, type FC } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const COPY_RESET_MS = 1600
const DEFAULT_LABELS: SharpeningLabels['codeBlock'] = {
    copy: '복사',
    copied: '복사됨',
    copyCode: '코드 복사',
    codeCopied: '코드 복사 완료',
    copySuccessMessage: '코드를 클립보드에 복사했습니다.',
    copyErrorMessage: '클립보드 복사에 실패했습니다.',
}

type CodeBlockCopyProps = {
    code: string
    labels?: Partial<SharpeningLabels['codeBlock']> | undefined
}

export const CodeBlockCopy: FC<CodeBlockCopyProps> = ({ code, labels }) => {
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [isCopied, setIsCopied] = useState(false)
    const text = useLabels('codeBlock', DEFAULT_LABELS, labels)

    const handleCopy = async () => {
        if (typeof navigator === 'undefined' || !navigator.clipboard) {
            return
        }

        try {
            await navigator.clipboard.writeText(code)
            setIsCopied(true)
            toast.success(text.copySuccessMessage)

            if (timerRef.current) {
                clearTimeout(timerRef.current)
            }

            timerRef.current = setTimeout(() => {
                setIsCopied(false)
            }, COPY_RESET_MS)
        } catch {
            setIsCopied(false)
            toast.error(text.copyErrorMessage)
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
            aria-label={isCopied ? text.codeCopied : text.copyCode}
            className='inline-flex h-6 items-center gap-1 rounded-[var(--sp-radius-control)] px-1.5 text-2xs leading-none font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0'>
            {isCopied ? <Check className='text-success' /> : <Copy />}
            <span>{isCopied ? text.copied : text.copy}</span>
        </button>
    )
}
