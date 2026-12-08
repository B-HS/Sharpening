import type { FC } from 'react'
import Link from 'next/link'
import { RotateCcw, Slash } from 'lucide-react'
import {
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@shared/ui/breadcrumb'
import { Button } from '@shared/ui/button'

const DEPLOYMENT_ID = 'dpl-8f3a2c'
const CURRENT_PAGE_TITLE = '2026년 12월 정기 릴리스 롤백 검토 · 결제 서비스 영향 분석'

export const BreadcrumbDemo: FC = () => (
    <div className='flex max-w-3xl min-w-0 flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>링크 경로 · asChild + Link · 현재 페이지</p>
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                            <Link href='/'>Sharpening</Link>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                            <Link href='/examples'>예시 화면</Link>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                            <Link href='/examples/paas-console'>배포 콘솔</Link>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage className='font-mono'>{DEPLOYMENT_ID}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>중간 단계 생략 · 사용자 지정 구분자</p>
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                            <Link href='/examples/workspace-settings'>ACME 워크스페이스</Link>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator>
                        <Slash />
                    </BreadcrumbSeparator>
                    <BreadcrumbItem>
                        <BreadcrumbEllipsis />
                    </BreadcrumbItem>
                    <BreadcrumbSeparator>
                        <Slash />
                    </BreadcrumbSeparator>
                    <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                            <Link href='/examples/paas-console'>sharpening-console</Link>
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator>
                        <Slash />
                    </BreadcrumbSeparator>
                    <BreadcrumbItem>
                        <BreadcrumbPage>배포 설정</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>바 안 배치 · 좁은 폭에서 앞 단계 숨김 · 말줄임</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <Breadcrumb className='flex min-w-0 flex-1 items-center px-3'>
                    <BreadcrumbList className='min-w-0 flex-nowrap whitespace-nowrap'>
                        <BreadcrumbItem className='hidden sm:inline-flex'>
                            <BreadcrumbLink asChild>
                                <Link href='/examples/workspace-settings'>ACME 워크스페이스</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className='hidden sm:inline-flex' />
                        <BreadcrumbItem>
                            <BreadcrumbLink asChild>
                                <Link href='/examples/paas-console'>배포</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem className='min-w-0'>
                            <BreadcrumbPage className='truncate leading-normal'>{CURRENT_PAGE_TITLE}</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <Button variant='ghost' size='bar' className='border-s border-border'>
                    <RotateCcw />
                    롤백
                </Button>
            </div>
        </section>
    </div>
)
