'use client'

import { useEffect, useRef, useState, type FC } from 'react'
import { Input } from '@shared/ui/input'
import { Kbd } from '@shared/ui/kbd'

const SINGLE_KEYS = ['Esc', 'Enter', 'Tab', 'Shift', 'Space'] as const

const SHORTCUTS = [
    { id: 'redeploy', label: '다시 배포', code: 'KeyD', keys: ['Shift', 'Alt', 'D'] },
    { id: 'logs', label: '로그 열기', code: 'KeyL', keys: ['Shift', 'Alt', 'L'] },
    { id: 'rollback', label: '이전 버전으로 롤백', code: 'KeyR', keys: ['Shift', 'Alt', 'R'] },
] as const

const SEARCH_SHORTCUT_KEY = '/'

const INPUT_TAG_NAMES = ['INPUT', 'TEXTAREA', 'SELECT']

export const KbdDemo: FC = () => {
    const searchRef = useRef<HTMLInputElement>(null)
    const [lastActionLabel, setLastActionLabel] = useState<string | null>(null)

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target
            const isTyping = target instanceof HTMLElement && (target.isContentEditable || INPUT_TAG_NAMES.includes(target.tagName))

            if (event.shiftKey && event.altKey && !event.ctrlKey && !event.metaKey) {
                const shortcut = SHORTCUTS.find(({ code }) => code === event.code)

                if (shortcut) {
                    event.preventDefault()
                    setLastActionLabel(shortcut.label)
                }

                return
            }

            if (event.key === SEARCH_SHORTCUT_KEY && !isTyping && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
                event.preventDefault()
                searchRef.current?.focus()
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    return (
        <div className='flex max-w-xl flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>단일 키</p>
                <div className='flex flex-wrap items-center gap-2'>
                    {SINGLE_KEYS.map((key) => (
                        <Kbd key={key}>{key}</Kbd>
                    ))}
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>조합 키 · 메뉴 행 오른쪽 정렬</p>
                <div className='border border-border bg-card'>
                    {SHORTCUTS.map((shortcut) => (
                        <div
                            key={shortcut.id}
                            className='flex h-8 items-center justify-between gap-3 border-b border-border px-3 leading-none last:border-b-0'>
                            <span className='min-w-0 truncate text-xs text-foreground'>{shortcut.label}</span>
                            <span className='flex shrink-0 items-center gap-1'>
                                {shortcut.keys.map((key, index) => (
                                    <span key={key} className='flex items-center gap-1'>
                                        {index > 0 && <span className='text-2xs text-muted-foreground'>+</span>}
                                        <Kbd>{key}</Kbd>
                                    </span>
                                ))}
                            </span>
                        </div>
                    ))}
                </div>
                <p className='text-2xs text-muted-foreground'>{lastActionLabel ? `실행됨 · ${lastActionLabel}` : '위 조합 키를 눌러 보세요.'}</p>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>입력 필드 옆 단축키</p>
                <div className='flex items-center gap-2'>
                    <Input ref={searchRef} type='text' aria-label='배포 검색' placeholder='배포 검색' autoComplete='off' className='min-w-0 flex-1' />
                    <Kbd aria-hidden>{SEARCH_SHORTCUT_KEY}</Kbd>
                </div>
            </section>
        </div>
    )
}
