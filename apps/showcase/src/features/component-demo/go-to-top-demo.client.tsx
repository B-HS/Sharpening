'use client'

import { useRef, type FC } from 'react'
import { GoToTop } from '@shared/ui/go-to-top'

const RELEASE_NOTES = [
    { version: '2.8.0', date: '2026-12-03', summary: '배포 승인 단계에 2인 검토를 추가했습니다.' },
    { version: '2.7.4', date: '2026-11-28', summary: '미리보기 환경의 빌드 캐시 적중률을 높였습니다.' },
    { version: '2.7.3', date: '2026-11-21', summary: '워크스페이스 초대 메일의 만료 시간을 7일로 늘렸습니다.' },
    { version: '2.7.2', date: '2026-11-14', summary: '로그 검색에 정규식 필터를 지원합니다.' },
    { version: '2.7.1', date: '2026-11-07', summary: '롤백 시 환경 변수 스냅샷을 함께 복원합니다.' },
    { version: '2.7.0', date: '2026-10-31', summary: '리전별 오류율 대시보드를 추가했습니다.' },
    { version: '2.6.2', date: '2026-10-24', summary: '도메인 인증서 자동 갱신 알림을 개선했습니다.' },
    { version: '2.6.1', date: '2026-10-17', summary: '문서 편집기의 한국어 입력 지연을 줄였습니다.' },
    { version: '2.6.0', date: '2026-10-10', summary: '팀별 배포 권한 정책을 도입했습니다.' },
    { version: '2.5.3', date: '2026-10-03', summary: '결제 내역 CSV 내보내기를 지원합니다.' },
] as const

const SMOOTH_THRESHOLD_PX = 120

const INSTANT_THRESHOLD_PX = 40

export const GoToTopDemo: FC = () => {
    const smoothScrollRef = useRef<HTMLDivElement>(null)
    const instantScrollRef = useRef<HTMLDivElement>(null)

    const releaseList = (
        <ul className='pb-15'>
            {RELEASE_NOTES.map((note) => (
                <li key={note.version} className='flex flex-col gap-1 border-b border-border px-3 py-2.5 last:border-b-0'>
                    <div className='flex items-center justify-between gap-2 font-mono text-2xs text-muted-foreground tabular-nums'>
                        <span className='text-foreground'>v{note.version}</span>
                        <time dateTime={note.date}>{note.date}</time>
                    </div>
                    <p className='text-xs leading-relaxed text-foreground'>{note.summary}</p>
                </li>
            ))}
        </ul>
    )

    return (
        <div className='grid max-w-4xl gap-5 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>targetRef · 부드러운 이동 · threshold 120</p>
                <div className='relative h-56 overflow-hidden border border-border bg-card [transform:translateZ(0)]'>
                    <div
                        ref={smoothScrollRef}
                        tabIndex={0}
                        role='region'
                        aria-label='릴리스 노트'
                        className='h-full overflow-y-auto focus-visible:-outline-offset-1'>
                        {releaseList}
                    </div>
                    <GoToTop targetRef={smoothScrollRef} threshold={SMOOTH_THRESHOLD_PX} ariaLabel='릴리스 노트 맨 위로 이동' />
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>isSmooth=false · 즉시 이동 · 왼쪽 아래 배치</p>
                <div className='relative h-56 overflow-hidden border border-border bg-card [transform:translateZ(0)]'>
                    <div
                        ref={instantScrollRef}
                        tabIndex={0}
                        role='region'
                        aria-label='지난 릴리스 노트'
                        className='h-full overflow-y-auto focus-visible:-outline-offset-1'>
                        {releaseList}
                    </div>
                    <GoToTop
                        targetRef={instantScrollRef}
                        threshold={INSTANT_THRESHOLD_PX}
                        isSmooth={false}
                        ariaLabel='지난 릴리스 노트 맨 위로 이동'
                        className='right-auto left-4'
                    />
                </div>
            </section>
        </div>
    )
}
