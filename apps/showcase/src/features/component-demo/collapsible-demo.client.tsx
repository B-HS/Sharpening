'use client'

import { useState, type FC } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@shared/ui/collapsible'

const BUILD_STEPS = [
    { id: 'install', label: '의존성 설치', durationSec: 12 },
    { id: 'typecheck', label: '타입 검사', durationSec: 9 },
    { id: 'test', label: '단위 테스트', durationSec: 21 },
    { id: 'bundle', label: '번들 생성', durationSec: 6 },
] as const

const DEPLOYMENTS = [
    { id: 'dpl-8f3a2c', branch: 'main', age: '3분 전' },
    { id: 'dpl-71c0de', branch: 'feat/billing-page', age: '24분 전' },
    { id: 'dpl-5e9b14', branch: 'main', age: '1시간 전' },
    { id: 'dpl-c2a7f0', branch: 'fix/login-redirect', age: '3시간 전' },
    { id: 'dpl-94d3b8', branch: 'main', age: '어제' },
    { id: 'dpl-0b6e52', branch: 'chore/deps', age: '어제' },
    { id: 'dpl-e81f9a', branch: 'main', age: '2일 전' },
    { id: 'dpl-3d5c27', branch: 'feat/audit-log', age: '3일 전' },
] as const

const VISIBLE_DEPLOYMENT_COUNT = 3

const SECTION_TRIGGER_CLASS_NAME =
    'flex h-9 w-full items-center justify-between gap-2 px-3 text-xs leading-none font-semibold text-foreground outline-none hover:bg-muted/40 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground'

export const CollapsibleDemo: FC = () => {
    const [isHistoryOpen, setIsHistoryOpen] = useState(false)

    const totalBuildSec = BUILD_STEPS.reduce((sum, step) => sum + step.durationSec, 0)
    const hiddenDeploymentCount = DEPLOYMENTS.length - VISIBLE_DEPLOYMENT_COUNT

    const renderDeploymentRow = (deployment: (typeof DEPLOYMENTS)[number]) => (
        <li key={deployment.id} className='flex h-9 items-center gap-3 border-b border-border px-3 text-xs leading-none'>
            <span className='font-mono text-foreground'>{deployment.id}</span>
            <span className='min-w-0 flex-1 truncate leading-normal text-muted-foreground'>{deployment.branch}</span>
            <span className='shrink-0 text-2xs text-muted-foreground'>{deployment.age}</span>
        </li>
    )

    return (
        <div className='grid gap-4 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>카드 안 섹션 · defaultOpen · disabled</p>
                <div className='border border-border bg-card'>
                    <Collapsible defaultOpen className='border-b border-border last:border-b-0'>
                        <CollapsibleTrigger asChild>
                            <button type='button' className={SECTION_TRIGGER_CLASS_NAME}>
                                <span className='min-w-0 truncate leading-normal'>
                                    빌드 로그 · <span className='tabular-nums'>{BUILD_STEPS.length}</span>단계 ·{' '}
                                    <span className='tabular-nums'>{totalBuildSec}</span>s
                                </span>
                                <ChevronDown />
                            </button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <ol className='border-t border-border'>
                                {BUILD_STEPS.map((step) => (
                                    <li
                                        key={step.id}
                                        className='flex h-8 items-center justify-between gap-3 border-b border-border px-3 text-xs leading-none last:border-b-0'>
                                        <span className='min-w-0 truncate leading-normal text-muted-foreground'>{step.label}</span>
                                        <span className='font-mono text-2xs text-foreground tabular-nums'>{step.durationSec}s</span>
                                    </li>
                                ))}
                            </ol>
                        </CollapsibleContent>
                    </Collapsible>
                    <Collapsible disabled className='border-b border-border last:border-b-0'>
                        <CollapsibleTrigger asChild>
                            <button type='button' className={SECTION_TRIGGER_CLASS_NAME}>
                                <span className='min-w-0 truncate leading-normal'>보관된 로그 · 90일 경과로 열람 불가</span>
                                <ChevronDown />
                            </button>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <p className='border-t border-border p-3 text-xs text-muted-foreground'>보관 기간이 지난 로그입니다.</p>
                        </CollapsibleContent>
                    </Collapsible>
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>open · onOpenChange · 더 보기</p>
                <Collapsible open={isHistoryOpen} onOpenChange={setIsHistoryOpen} className='border border-border bg-card'>
                    <ul>{DEPLOYMENTS.slice(0, VISIBLE_DEPLOYMENT_COUNT).map(renderDeploymentRow)}</ul>
                    <CollapsibleContent>
                        <ul>{DEPLOYMENTS.slice(VISIBLE_DEPLOYMENT_COUNT).map(renderDeploymentRow)}</ul>
                    </CollapsibleContent>
                    <div className='flex h-10 items-stretch'>
                        <p className='min-w-0 flex-1 self-center truncate px-3 text-2xs leading-normal text-muted-foreground'>
                            전체 <span className='text-foreground tabular-nums'>{DEPLOYMENTS.length}</span>건
                        </p>
                        <CollapsibleTrigger asChild>
                            <Button variant='ghost' size='bar' className='border-s border-border'>
                                {isHistoryOpen ? (
                                    '접기'
                                ) : (
                                    <span>
                                        <span className='tabular-nums'>{hiddenDeploymentCount}</span>건 더 보기
                                    </span>
                                )}
                                <ChevronDown />
                            </Button>
                        </CollapsibleTrigger>
                    </div>
                </Collapsible>
            </section>
        </div>
    )
}
