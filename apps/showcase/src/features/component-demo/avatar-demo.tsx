import type { FC } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@shared/ui/avatar'
import { Badge } from '@shared/ui/badge'

const SIZES = [
    { label: 'size-6', className: 'size-6' },
    { label: 'size-8', className: 'size-8' },
    { label: 'size-10', className: 'size-10' },
    { label: 'size-12', className: 'size-12' },
] as const

const MEMBERS = [
    { initials: 'KS', name: '김서연', email: 'seoyeon@sharpening.dev', role: 'OWNER', variant: 'signal' },
    { initials: 'PJ', name: '박지훈', email: 'jihun@sharpening.dev', role: 'DEPLOY', variant: 'secondary' },
    { initials: 'LH', name: '이하늘', email: 'haneul@sharpening.dev', role: 'MEMBER', variant: 'outline' },
] as const

const HIDDEN_MEMBER_COUNT = 5

const LOADED_IMAGE_SRC =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%2352525b'/%3E%3Ccircle cx='32' cy='26' r='11' fill='%23a1a1aa'/%3E%3Crect x='12' y='42' width='40' height='22' fill='%23a1a1aa'/%3E%3C/svg%3E"

const BROKEN_IMAGE_SRC = 'data:image/png;base64,'

export const AvatarDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>크기 · className으로 size 지정</p>
            <div className='flex flex-wrap items-end gap-3'>
                {SIZES.map((size) => (
                    <div key={size.label} className='flex w-16 flex-col items-start gap-1.5'>
                        <Avatar className={size.className}>
                            <AvatarFallback>KS</AvatarFallback>
                        </Avatar>
                        <span className='font-mono text-2xs text-muted-foreground'>{size.label}</span>
                    </div>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>이미지 · 로드 실패 · 이니셜만</p>
            <div className='flex flex-wrap items-center gap-3'>
                <Avatar>
                    <AvatarImage src={LOADED_IMAGE_SRC} alt='김서연' />
                    <AvatarFallback>KS</AvatarFallback>
                </Avatar>
                <Avatar>
                    <AvatarImage src={BROKEN_IMAGE_SRC} alt='박지훈' />
                    <AvatarFallback>PJ</AvatarFallback>
                </Avatar>
                <Avatar>
                    <AvatarFallback>LH</AvatarFallback>
                </Avatar>
                <span className='min-w-0 text-xs text-muted-foreground'>이미지가 있으면 이미지를, 불러오지 못하거나 없으면 이니셜을 표시합니다.</span>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>겹친 그룹 · 선 하나만 유지</p>
            <div className='flex items-center'>
                {MEMBERS.map((member) => (
                    <Avatar key={member.initials} className='-ms-px first:ms-0'>
                        <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                ))}
                <Avatar className='-ms-px'>
                    <AvatarFallback className='tabular-nums'>+{HIDDEN_MEMBER_COUNT}</AvatarFallback>
                </Avatar>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>목록 행 안의 아바타</p>
            <ul className='flex flex-col border border-border bg-card'>
                {MEMBERS.map((member) => (
                    <li key={member.email} className='flex h-12 items-center gap-3 border-b border-border px-3 last:border-b-0'>
                        <Avatar>
                            <AvatarFallback>{member.initials}</AvatarFallback>
                        </Avatar>
                        <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                            <span className='truncate text-xs leading-4'>{member.name}</span>
                            <span className='truncate text-2xs leading-4 text-muted-foreground'>{member.email}</span>
                        </div>
                        <Badge variant={member.variant}>{member.role}</Badge>
                    </li>
                ))}
            </ul>
        </section>
    </div>
)
