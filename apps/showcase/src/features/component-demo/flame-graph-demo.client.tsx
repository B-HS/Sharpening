'use client'

import { type FC, useState } from 'react'
import { FlameGraph, type FlameFrame } from '@shared/ui/flame-graph'
import { Input } from '@shared/ui/input'

const ROOT: FlameFrame = {
    name: '전체',
    value: 500,
    children: [
        {
            name: 'serve',
            detail: 'server.ts',
            value: 420,
            children: [
                {
                    name: 'renderPage',
                    detail: 'render.ts',
                    value: 250,
                    children: [
                        {
                            name: 'renderList',
                            detail: 'list.tsx',
                            value: 160,
                            children: [{ name: 'formatDate', detail: 'date.ts', value: 70, children: [] }],
                        },
                        { name: 'escapeHtml', detail: 'html.ts', value: 60, children: [] },
                    ],
                },
                {
                    name: 'readSession',
                    detail: 'session.ts',
                    value: 120,
                    children: [{ name: 'verifySignature', detail: 'crypto.ts', value: 90, children: [] }],
                },
            ],
        },
        { name: 'collectGarbage', value: 80, children: [] },
    ],
}

const formatSamples = (value: number) => `${value.toLocaleString('ko-KR')}개`

export const FlameGraphDemo: FC = () => {
    const [highlight, setHighlight] = useState('')

    return (
        <div className='flex max-w-3xl min-w-0 flex-col border border-border bg-card'>
            <div className='border-b border-border p-2'>
                <Input
                    value={highlight}
                    onChange={(event) => setHighlight(event.target.value)}
                    placeholder='함수 이름 찾기'
                    aria-label='함수 이름 찾기'
                />
            </div>
            <FlameGraph root={ROOT} ariaLabel='CPU 를 쓴 함수' formatValue={formatSamples} highlight={highlight} />
        </div>
    )
}
