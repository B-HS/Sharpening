import type { FC } from 'react'
import { CircleCheck, CircleX, Clock, TriangleAlert } from 'lucide-react'
import { Badge } from '@shared/ui/badge'

const VARIANTS = ['default', 'secondary', 'outline', 'signal', 'destructive', 'warning', 'success'] as const

const FAILED_COUNT = 0

const PENDING_COUNT = 3

const SERVICES = [
    { name: 'console-api', status: '정상', variant: 'success' },
    { name: 'billing-worker', status: '지연', variant: 'warning' },
    { name: 'docs-site', status: '장애', variant: 'destructive' },
    { name: 'preview-142', status: '배포 중', variant: 'signal' },
] as const

export const BadgeDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>변형</p>
            <div className='flex flex-wrap items-center gap-2'>
                {VARIANTS.map((variant) => (
                    <Badge key={variant} variant={variant}>
                        {variant}
                    </Badge>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>아이콘과 텍스트 · 개수</p>
            <div className='flex flex-wrap items-center gap-2'>
                <Badge variant='success'>
                    <CircleCheck />
                    배포 완료
                </Badge>
                <Badge variant='warning'>
                    <TriangleAlert />
                    지연
                </Badge>
                <Badge variant='destructive'>
                    <CircleX />
                    실패
                </Badge>
                <Badge variant='secondary'>
                    <Clock />
                    대기
                </Badge>
                <Badge variant='outline'>
                    실패 <span className='text-muted-foreground'>{FAILED_COUNT}</span>
                </Badge>
                <Badge variant='outline'>
                    대기 <span>{PENDING_COUNT}</span>
                </Badge>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>목록 행 안의 상태 표시</p>
            <ul className='flex flex-col border border-border bg-card'>
                {SERVICES.map((service) => (
                    <li key={service.name} className='flex h-9 items-center justify-between gap-3 border-b border-border px-3 last:border-b-0'>
                        <span className='min-w-0 truncate font-mono text-xs'>{service.name}</span>
                        <Badge variant={service.variant}>{service.status}</Badge>
                    </li>
                ))}
            </ul>
        </section>
    </div>
)
