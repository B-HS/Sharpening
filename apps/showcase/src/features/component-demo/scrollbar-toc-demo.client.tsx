'use client'

import { useRef, useState, type FC } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { ScrollbarToc } from '@shared/ui/scrollbar-toc'

const RUNBOOK_SECTIONS = [
    {
        id: 'precheck',
        title: '1. 배포 전 점검',
        steps: [
            {
                id: 'env',
                title: '환경 변수 확인',
                body: '운영 워크스페이스의 환경 변수 변경 이력을 확인하고, 이번 릴리스에 필요한 키가 모두 등록됐는지 점검합니다.',
            },
            {
                id: 'migration',
                title: '마이그레이션 검토',
                body: '스키마 변경이 있으면 되돌리기 스크립트를 함께 리뷰하고, 잠금 시간이 긴 작업은 점검 시간대로 미룹니다.',
            },
        ],
    },
    {
        id: 'rollout',
        title: '2. 단계 배포',
        steps: [
            { id: 'canary', title: '카나리 10%', body: '트래픽의 10%만 새 버전으로 보내고 15분 동안 오류율과 응답 지연을 관찰합니다.' },
            { id: 'full', title: '전체 전환', body: '지표가 기준 안에 있으면 나머지 트래픽을 전환하고 배포 채널에 완료를 공유합니다.' },
        ],
    },
    {
        id: 'rollback',
        title: '3. 롤백 절차',
        steps: [
            { id: 'revert', title: '이전 버전 복원', body: '대시보드에서 직전 운영 배포를 다시 승격하고, 원인 분석 문서를 24시간 안에 작성합니다.' },
        ],
    },
] as const

const EXCLUDED_HEADING_LEVELS = [4, 5, 6]

const PAGE_INDICATOR_RIGHT_OFFSET_PX = 8

const EXPANDED_LABEL_WIDTH_PX = 168

const INDICATOR_GAP_PX = 8

const DEMO_RIGHT_OFFSET_PX = PAGE_INDICATOR_RIGHT_OFFSET_PX + EXPANDED_LABEL_WIDTH_PX + INDICATOR_GAP_PX

const INDICATOR_COUNT = RUNBOOK_SECTIONS.reduce((total, section) => total + 1 + section.steps.length, 0)

export const ScrollbarTocDemo: FC = () => {
    const articleRef = useRef<HTMLElement>(null)
    const [isTocVisible, setIsTocVisible] = useState(false)

    return (
        <div className='flex max-w-3xl min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>
                containerRef · exceptLevel · rightOffset 184 · 문서 인디케이터 왼쪽 · lg 이상에서 표시
            </p>
            <div className='border border-border bg-card'>
                <div className='flex h-10 items-stretch border-b border-border'>
                    <span className='flex min-w-0 flex-1 items-center gap-2 truncate px-3 text-xs leading-normal font-semibold text-foreground'>
                        <span className='truncate font-mono'>runbook/deploy.md</span>
                        <span className='font-normal text-muted-foreground tabular-nums'>항목 {INDICATOR_COUNT}</span>
                    </span>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar'
                        aria-pressed={isTocVisible}
                        onClick={() => setIsTocVisible((previous) => !previous)}
                        className='border-l border-border'>
                        {isTocVisible ? <EyeOff /> : <Eye />}
                        {isTocVisible ? '인디케이터 끄기' : '인디케이터 켜기'}
                    </Button>
                </div>
                <article ref={articleRef} className='flex flex-col gap-4 p-4'>
                    {RUNBOOK_SECTIONS.map((section) => (
                        <section key={section.id} className='flex flex-col gap-3'>
                            <h2 className='text-sm font-semibold text-foreground'>{section.title}</h2>
                            {section.steps.map((step) => (
                                <div key={step.id} className='flex flex-col gap-1'>
                                    <h3 className='text-xs font-semibold text-foreground'>{step.title}</h3>
                                    <p className='text-xs leading-relaxed text-muted-foreground'>{step.body}</p>
                                </div>
                            ))}
                        </section>
                    ))}
                    <div className='flex flex-col gap-1'>
                        <h4 className='text-2xs font-medium text-muted-foreground'>부록 · 비상 연락처</h4>
                        <p className='font-mono text-2xs text-muted-foreground'>#platform-oncall</p>
                    </div>
                </article>
            </div>
            {isTocVisible && <ScrollbarToc containerRef={articleRef} exceptLevel={EXCLUDED_HEADING_LEVELS} rightOffset={DEMO_RIGHT_OFFSET_PX} />}
        </div>
    )
}
