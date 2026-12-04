import type { FC } from 'react'
import { Typography } from '@shared/ui/typography'

const HEADING_ROWS = [
    { variant: 'display', Tag: 'h3', sample: '배포 현황' },
    { variant: 'h1', Tag: 'h3', sample: '워크스페이스 설정' },
    { variant: 'h2', Tag: 'h4', sample: '멤버 관리' },
    { variant: 'h3', Tag: 'h5', sample: '접근 권한' },
] as const

const TEXT_ROWS = [
    { variant: 'doc', sample: '배포가 끝나면 변경 사항이 프로덕션 도메인에 반영되고, 이전 버전은 롤백용으로 보관됩니다.' },
    { variant: 'body', sample: '팀원을 초대하면 이메일로 참여 링크가 전송됩니다.' },
    { variant: 'muted', sample: '마지막 배포는 3분 전에 완료되었습니다.' },
] as const

const LABEL_ROWS = [
    { variant: 'micro', sample: '최근 배포' },
    { variant: 'eyebrow', sample: 'Deployments' },
] as const

const REQUEST_COUNT = 12480

const ERROR_COUNT = 0

const ROW_CLASS = 'grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-3'

const LABEL_CLASS = 'font-mono text-2xs text-muted-foreground'

export const TypographyDemo: FC = () => (
    <div className='flex max-w-3xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-3'>
            <p className='text-2xs font-medium text-muted-foreground'>제목 위계 · 페이지 제목은 하나만 두고 asChild로 태그 지정</p>
            {HEADING_ROWS.map((row) => (
                <div key={row.variant} className={ROW_CLASS}>
                    <span className={LABEL_CLASS}>{row.variant}</span>
                    <Typography asChild variant={row.variant}>
                        <row.Tag>{row.sample}</row.Tag>
                    </Typography>
                </div>
            ))}
        </section>
        <section className='flex min-w-0 flex-col gap-3'>
            <p className='text-2xs font-medium text-muted-foreground'>본문 · 보조 문구</p>
            {TEXT_ROWS.map((row) => (
                <div key={row.variant} className={ROW_CLASS}>
                    <span className={LABEL_CLASS}>{row.variant}</span>
                    <Typography variant={row.variant}>{row.sample}</Typography>
                </div>
            ))}
        </section>
        <section className='flex min-w-0 flex-col gap-3'>
            <p className='text-2xs font-medium text-muted-foreground'>수치 · 0은 muted</p>
            <div className={ROW_CLASS}>
                <span className={LABEL_CLASS}>metric</span>
                <Typography variant='metric'>{REQUEST_COUNT.toLocaleString('ko-KR')}</Typography>
            </div>
            <div className={ROW_CLASS}>
                <span className={LABEL_CLASS}>submetric</span>
                <Typography variant='submetric' className={ERROR_COUNT === 0 ? 'text-muted-foreground' : undefined}>
                    {ERROR_COUNT.toLocaleString('ko-KR')}
                </Typography>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-3'>
            <p className='text-2xs font-medium text-muted-foreground'>레이블 · 인라인 코드 · asChild</p>
            {LABEL_ROWS.map((row) => (
                <div key={row.variant} className={ROW_CLASS}>
                    <span className={LABEL_CLASS}>{row.variant}</span>
                    <Typography variant={row.variant}>{row.sample}</Typography>
                </div>
            ))}
            <div className={ROW_CLASS}>
                <span className={LABEL_CLASS}>code</span>
                <p className='min-w-0 text-xs text-foreground'>
                    환경 변수 <Typography variant='code'>DATABASE_URL</Typography>을 등록하세요.
                </p>
            </div>
            <div className={ROW_CLASS}>
                <span className={LABEL_CLASS}>asChild</span>
                <Typography asChild variant='muted'>
                    <time dateTime='2026-12-04'>2026년 12월 4일 배포</time>
                </Typography>
            </div>
        </section>
    </div>
)
