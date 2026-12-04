'use client'

import { useState, type FC } from 'react'
import { Checkbox } from '@shared/ui/checkbox'
import { Label } from '@shared/ui/label'

const ENVIRONMENTS = [
    { id: 'production', name: 'Production', branch: 'main' },
    { id: 'staging', name: 'Staging', branch: 'release/*' },
    { id: 'preview', name: 'Preview', branch: 'feature/*' },
    { id: 'development', name: 'Development', branch: 'dev' },
] as const

type EnvironmentId = (typeof ENVIRONMENTS)[number]['id']

const DEFAULT_SELECTED: readonly EnvironmentId[] = ['production', 'staging']

const getSelectAllState = (selectedCount: number) => {
    if (selectedCount === 0) {
        return false
    }

    if (selectedCount === ENVIRONMENTS.length) {
        return true
    }

    return 'indeterminate' as const
}

export const CheckboxDemo: FC = () => {
    const [selectedIds, setSelectedIds] = useState(DEFAULT_SELECTED)

    const selectedCount = selectedIds.length

    const handleToggle = (id: EnvironmentId, isChecked: boolean) =>
        setSelectedIds((previous) => (isChecked ? [...previous, id] : previous.filter((selectedId) => selectedId !== id)))

    return (
        <div className='grid max-w-4xl gap-5 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 · 설명 · 비활성</p>
                <div className='flex flex-col gap-3'>
                    <div className='flex flex-col gap-1.5'>
                        <div className='flex items-center gap-2'>
                            <Checkbox id='checkbox-demo-protect' defaultChecked />
                            <Label htmlFor='checkbox-demo-protect'>기본 브랜치 보호</Label>
                        </div>
                        <p className='pl-6 text-2xs text-muted-foreground'>리뷰 승인 없이 main 브랜치에 푸시할 수 없습니다.</p>
                    </div>
                    <div className='flex flex-col gap-1.5'>
                        <div className='flex items-center gap-2'>
                            <Checkbox id='checkbox-demo-signed' />
                            <Label htmlFor='checkbox-demo-signed'>서명된 커밋만 허용</Label>
                        </div>
                        <p className='pl-6 text-2xs text-muted-foreground'>GPG 또는 SSH 서명이 없는 커밋은 거부합니다.</p>
                    </div>
                    <div className='flex items-center gap-2'>
                        <Checkbox id='checkbox-demo-audit' defaultChecked disabled />
                        <Label htmlFor='checkbox-demo-audit'>감사 로그 보관 (조직 정책)</Label>
                    </div>
                    <div className='flex items-center gap-2'>
                        <Checkbox id='checkbox-demo-public' disabled />
                        <Label htmlFor='checkbox-demo-public'>저장소 공개 (요금제 제한)</Label>
                    </div>
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>목록 선택 · 부분 선택 · 개수</p>
                <div className='border border-border bg-card'>
                    <div className='flex h-9 items-stretch border-b border-border'>
                        <Label className='min-w-0 flex-1 gap-2 px-3 hover:bg-muted/60'>
                            <Checkbox
                                aria-label='모든 환경 선택'
                                checked={getSelectAllState(selectedCount)}
                                onCheckedChange={(checked) => setSelectedIds(checked === true ? ENVIRONMENTS.map(({ id }) => id) : [])}
                            />
                            <span className='min-w-0 flex-1 truncate leading-normal font-semibold'>배포 대상 환경</span>
                        </Label>
                        <span className='flex shrink-0 items-center px-3 text-2xs text-muted-foreground tabular-nums'>
                            <span className={selectedCount === 0 ? 'text-muted-foreground' : 'text-foreground'}>{selectedCount}</span>/
                            {ENVIRONMENTS.length}
                        </span>
                    </div>
                    <ul className='flex flex-col'>
                        {ENVIRONMENTS.map((environment) => (
                            <li key={environment.id} className='border-b border-border last:border-b-0'>
                                <Label className='h-9 gap-2 px-3 hover:bg-muted/60'>
                                    <Checkbox
                                        checked={selectedIds.includes(environment.id)}
                                        onCheckedChange={(checked) => handleToggle(environment.id, checked === true)}
                                    />
                                    <span className='min-w-0 flex-1 truncate leading-normal'>{environment.name}</span>
                                    <span className='shrink-0 font-mono text-2xs font-normal text-muted-foreground'>{environment.branch}</span>
                                </Label>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </div>
    )
}
