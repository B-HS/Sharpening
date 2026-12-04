import type { FC } from 'react'
import { Badge } from '@shared/ui/badge'
import { ResizableSplit } from '@shared/ui/resizable'

const BUILD_LOGS = ['14:02:11 의존성 설치', '14:02:34 타입 검사 통과', '14:02:51 번들 생성', '14:03:08 배포 대기열 등록'] as const

const BUILD_DURATION_SECONDS = 57

const CHANGED_FILE_COUNT = 12

const FAILED_CHECK_COUNT = 0

const DEPLOYMENTS = [
    { name: 'console', status: '진행 중', variant: 'signal' },
    { name: 'docs', status: '완료', variant: 'success' },
    { name: 'billing', status: '실패', variant: 'destructive' },
    { name: 'landing', status: '완료', variant: 'success' },
] as const

export const ResizableDemo: FC = () => (
    <div className='flex max-w-3xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>기본 · 50 대 50 분할</p>
            <ResizableSplit
                className='border border-border bg-card'
                left={
                    <div className='border-b border-border lg:border-b-0'>
                        <p className='flex h-8 items-center border-b border-border px-3 text-2xs font-medium text-muted-foreground'>빌드 로그</p>
                        <ul>
                            {BUILD_LOGS.map((line) => (
                                <li
                                    key={line}
                                    className='flex h-8 items-center truncate border-b border-border px-3 font-mono text-2xs last:border-b-0'>
                                    {line}
                                </li>
                            ))}
                        </ul>
                    </div>
                }
                right={
                    <div>
                        <p className='flex h-8 items-center border-b border-border px-3 text-2xs font-medium text-muted-foreground'>빌드 요약</p>
                        <dl className='flex flex-col gap-2 p-3 text-xs'>
                            <div className='flex items-center justify-between gap-2'>
                                <dt className='text-muted-foreground'>소요 시간(초)</dt>
                                <dd className='tabular-nums'>{BUILD_DURATION_SECONDS}</dd>
                            </div>
                            <div className='flex items-center justify-between gap-2'>
                                <dt className='text-muted-foreground'>변경된 파일</dt>
                                <dd className='tabular-nums'>{CHANGED_FILE_COUNT}</dd>
                            </div>
                            <div className='flex items-center justify-between gap-2'>
                                <dt className='text-muted-foreground'>실패한 검사</dt>
                                <dd className='text-muted-foreground tabular-nums'>{FAILED_CHECK_COUNT}</dd>
                            </div>
                        </dl>
                    </div>
                }
            />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>defaultRatio 30 · 좌측 목록과 우측 상세</p>
            <ResizableSplit
                defaultRatio={30}
                className='border border-border bg-card'
                left={
                    <ul className='border-b border-border lg:border-b-0'>
                        {DEPLOYMENTS.map((deployment) => (
                            <li key={deployment.name} className='flex h-10 items-center border-b border-border px-3 text-xs last:border-b-0'>
                                <span className='min-w-0 truncate'>{deployment.name}</span>
                            </li>
                        ))}
                    </ul>
                }
                right={
                    <div className='flex flex-col gap-2 p-3'>
                        <p className='text-xs font-semibold'>배포 상태</p>
                        <div className='flex flex-wrap items-center gap-1.5'>
                            {DEPLOYMENTS.map((deployment) => (
                                <Badge key={deployment.name} variant={deployment.variant}>
                                    {deployment.name} {deployment.status}
                                </Badge>
                            ))}
                        </div>
                    </div>
                }
            />
        </section>
        <p className='text-2xs text-muted-foreground'>
            구분선을 끌거나 포커스한 뒤 좌우 방향키로 조절합니다. 1024px 미만에서는 위아래로 쌓이고 구분선은 숨겨집니다.
        </p>
    </div>
)
