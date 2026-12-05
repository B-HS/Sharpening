import type { FC } from 'react'
import { Badge } from '@shared/ui/badge'
import { ScrollArea, ScrollBar } from '@shared/ui/scroll-area'

const LOG_LINES = [
    { time: '14:02:11', message: '빌드 시작' },
    { time: '14:02:14', message: '의존성 설치' },
    { time: '14:02:34', message: '타입 검사 통과' },
    { time: '14:02:41', message: '린트 통과' },
    { time: '14:02:51', message: '번들 생성' },
    { time: '14:03:02', message: '정적 자산 업로드' },
    { time: '14:03:08', message: '배포 대기열 등록' },
    { time: '14:03:15', message: '헬스 체크 시작' },
    { time: '14:03:22', message: '트래픽 10% 전환' },
    { time: '14:03:40', message: '트래픽 50% 전환' },
    { time: '14:03:58', message: '트래픽 100% 전환' },
    { time: '14:04:05', message: '이전 배포 보관' },
] as const

const ENVIRONMENTS = [
    { name: 'production', region: 'ap-northeast-2', variant: 'success' },
    { name: 'staging', region: 'ap-northeast-2', variant: 'secondary' },
    { name: 'preview-142', region: 'us-east-1', variant: 'signal' },
    { name: 'preview-141', region: 'us-east-1', variant: 'outline' },
    { name: 'canary', region: 'eu-west-1', variant: 'warning' },
    { name: 'sandbox', region: 'ap-northeast-1', variant: 'outline' },
] as const

export const ScrollAreaDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>세로 스크롤 · 고정 높이</p>
            <ScrollArea className='h-52 border border-border bg-card'>
                <ul>
                    {LOG_LINES.map((line) => (
                        <li key={line.time} className='flex h-8 items-center gap-3 border-b border-border px-3 text-xs last:border-b-0'>
                            <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{line.time}</span>
                            <span>{line.message}</span>
                        </li>
                    ))}
                </ul>
            </ScrollArea>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>가로 스크롤 · ScrollBar orientation horizontal</p>
            <ScrollArea className='w-full border border-border bg-card'>
                <div className='flex w-max'>
                    {ENVIRONMENTS.map((environment) => (
                        <div key={environment.name} className='flex w-44 flex-col gap-1.5 border-e border-border p-3 last:border-e-0'>
                            <Badge variant={environment.variant} className='self-start'>
                                {environment.name}
                            </Badge>
                            <span className='font-mono text-2xs text-muted-foreground'>{environment.region}</span>
                        </div>
                    ))}
                </div>
                <ScrollBar orientation='horizontal' />
            </ScrollArea>
        </section>
    </div>
)
