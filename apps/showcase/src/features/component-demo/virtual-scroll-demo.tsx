import type { FC } from 'react'
import { cn } from '@shared/lib/cn'
import { Badge } from '@shared/ui/badge'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

const DEPLOYMENTS = [
    { id: 'dpl-4821', service: 'console-web', branch: 'main', status: '운영', durationSeconds: 94 },
    { id: 'dpl-4820', service: 'billing-api', branch: 'release/2.8', status: '운영', durationSeconds: 211 },
    { id: 'dpl-4819', service: 'auth-gateway', branch: 'main', status: '롤백', durationSeconds: 63 },
    { id: 'dpl-4818', service: 'search-indexer', branch: 'feat/ko-tokenizer', status: '미리보기', durationSeconds: 148 },
    { id: 'dpl-4817', service: 'notification-worker', branch: 'main', status: '운영', durationSeconds: 77 },
    { id: 'dpl-4816', service: 'docs-site', branch: 'docs/editor-guide', status: '미리보기', durationSeconds: 52 },
    { id: 'dpl-4815', service: 'media-proxy', branch: 'main', status: '운영', durationSeconds: 120 },
    { id: 'dpl-4814', service: 'console-web', branch: 'fix/session-timeout', status: '미리보기', durationSeconds: 89 },
] as const

const ACTIVITY_LOGS = [
    { id: 'log-12', time: '14:32', message: '김하린 님이 billing-api 운영 배포를 승인했습니다.' },
    { id: 'log-11', time: '14:28', message: 'auth-gateway 배포가 상태 검사 실패로 롤백되었습니다.' },
    { id: 'log-10', time: '14:15', message: '워크스페이스 결제 수단이 법인 카드로 변경되었습니다.' },
    { id: 'log-09', time: '13:57', message: 'search-indexer 미리보기 환경이 생성되었습니다.' },
    { id: 'log-08', time: '13:40', message: '박준호 님이 운영 환경 변수 3개를 수정했습니다.' },
    { id: 'log-07', time: '13:22', message: 'docs-site 빌드 캐시가 초기화되었습니다.' },
    { id: 'log-06', time: '12:58', message: 'notification-worker 인스턴스가 4대로 늘어났습니다.' },
    { id: 'log-05', time: '12:31', message: '이서연 님이 프로젝트 멤버로 초대되었습니다.' },
    { id: 'log-04', time: '11:47', message: 'media-proxy 도메인 인증서가 갱신되었습니다.' },
    { id: 'log-03', time: '11:05', message: 'console-web 운영 배포가 완료되었습니다.' },
] as const

const ERROR_HOURS = ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'] as const

const REGION_ERROR_COUNTS = [
    { region: '서울', counts: [0, 0, 1, 0, 3, 7, 12, 9, 4, 2, 1, 0] },
    { region: '도쿄', counts: [1, 0, 0, 0, 2, 5, 8, 6, 3, 1, 0, 0] },
    { region: '싱가포르', counts: [0, 2, 1, 0, 0, 4, 6, 11, 5, 2, 0, 1] },
    { region: '프랑크푸르트', counts: [3, 1, 0, 0, 0, 0, 2, 4, 9, 13, 6, 2] },
    { region: '버지니아', counts: [8, 5, 2, 1, 0, 0, 0, 1, 3, 6, 10, 9] },
    { region: '오리건', counts: [6, 7, 3, 1, 0, 0, 0, 0, 2, 4, 8, 11] },
    { region: '상파울루', counts: [2, 1, 0, 0, 0, 1, 0, 2, 3, 5, 4, 3] },
    { region: '시드니', counts: [4, 6, 9, 5, 2, 0, 0, 0, 0, 1, 2, 3] },
] as const

const LOG_HIDE_DELAY_MS = 2000

export const VirtualScrollDemo: FC = () => (
    <div className='flex min-w-0 flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>horizontal · alwaysVisible · 드래그 스와이프 · 휠 가로 변환</p>
            <VirtualScroll orientation='horizontal' alwaysVisible className='border border-border bg-background'>
                <div className='flex w-max gap-px bg-border'>
                    {DEPLOYMENTS.map((deployment) => (
                        <article key={deployment.id} className='flex w-56 shrink-0 flex-col gap-2 bg-card p-3 select-none'>
                            <div className='flex items-center justify-between gap-2'>
                                <span className='font-mono text-2xs text-muted-foreground'>{deployment.id}</span>
                                <Badge variant={deployment.status === '롤백' ? 'destructive' : 'outline'}>{deployment.status}</Badge>
                            </div>
                            <p className='truncate text-xs font-semibold text-foreground'>{deployment.service}</p>
                            <div className='flex items-center justify-between gap-2 text-2xs text-muted-foreground'>
                                <span className='truncate font-mono'>{deployment.branch}</span>
                                <span className='shrink-0 tabular-nums'>{deployment.durationSeconds}s</span>
                            </div>
                        </article>
                    ))}
                </div>
            </VirtualScroll>
        </section>
        <div className='grid gap-5 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>vertical · 고정 높이 · 자동 숨김 hideDelayMs</p>
                <VirtualScroll hideDelayMs={LOG_HIDE_DELAY_MS} className='border border-border bg-card' viewportClassName='h-48'>
                    <ul aria-label='최근 활동'>
                        {ACTIVITY_LOGS.map((log) => (
                            <li key={log.id} className='flex items-start gap-3 border-b border-border px-3 py-2 last:border-b-0'>
                                <time className='shrink-0 font-mono text-2xs leading-relaxed text-muted-foreground tabular-nums'>{log.time}</time>
                                <span className='min-w-0 text-xs leading-relaxed text-foreground'>{log.message}</span>
                            </li>
                        ))}
                    </ul>
                </VirtualScroll>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>both · 2축 스크롤 · 리전별 시간대 오류 건수</p>
                <VirtualScroll orientation='both' className='border border-border bg-card' viewportClassName='h-48'>
                    <table className='w-max border-collapse text-xs'>
                        <thead>
                            <tr className='border-b border-border bg-muted/30'>
                                <th scope='col' className='h-8 w-28 px-3 text-left font-medium text-muted-foreground'>
                                    리전
                                </th>
                                {ERROR_HOURS.map((hour) => (
                                    <th
                                        key={hour}
                                        scope='col'
                                        className='h-8 w-16 px-3 text-right font-mono font-medium text-muted-foreground tabular-nums'>
                                        {hour}시
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {REGION_ERROR_COUNTS.map((row) => (
                                <tr key={row.region} className='border-b border-border last:border-b-0'>
                                    <th scope='row' className='h-8 px-3 text-left font-medium whitespace-nowrap text-foreground'>
                                        {row.region}
                                    </th>
                                    {row.counts.map((count, hourIndex) => (
                                        <td
                                            key={ERROR_HOURS[hourIndex]}
                                            className={cn(
                                                'h-8 px-3 text-right font-mono tabular-nums',
                                                count === 0 ? 'text-muted-foreground' : 'text-foreground',
                                            )}>
                                            {count}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </VirtualScroll>
            </section>
        </div>
    </div>
)
