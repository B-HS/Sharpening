import type { FC } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'

const DEPLOYMENT_COUNT = 12

const LOG_COUNT = 0

export const TabsDemo: FC = () => (
    <div className='grid gap-4 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>bar · 오픈형 섹션 바</p>
            <Tabs defaultValue='overview' className='border border-border bg-card'>
                <TabsList variant='bar'>
                    <TabsTrigger value='overview'>개요</TabsTrigger>
                    <TabsTrigger value='deployments'>
                        배포
                        <span className='tabular-nums'>{DEPLOYMENT_COUNT}</span>
                    </TabsTrigger>
                    <TabsTrigger value='logs'>
                        로그
                        <span className='text-muted-foreground tabular-nums'>{LOG_COUNT}</span>
                    </TabsTrigger>
                </TabsList>
                <TabsContent value='overview' className='p-3 text-xs text-muted-foreground'>
                    서비스 상태와 최근 변경 사항을 요약합니다.
                </TabsContent>
                <TabsContent value='deployments' className='p-3 text-xs text-muted-foreground'>
                    최근 <span className='text-foreground tabular-nums'>{DEPLOYMENT_COUNT}</span>건의 배포 기록입니다.
                </TabsContent>
                <TabsContent value='logs' className='p-3 text-xs text-muted-foreground'>
                    수집된 로그가 없습니다.
                </TabsContent>
            </Tabs>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>fitted · 카드 안 전폭 분할</p>
            <Tabs defaultValue='general' className='border border-border bg-card'>
                <TabsList variant='fitted'>
                    <TabsTrigger value='general'>일반</TabsTrigger>
                    <TabsTrigger value='security'>보안</TabsTrigger>
                    <TabsTrigger value='billing'>결제</TabsTrigger>
                </TabsList>
                <TabsContent value='general' className='p-3 text-xs text-muted-foreground'>
                    워크스페이스 이름과 기본 언어를 설정합니다.
                </TabsContent>
                <TabsContent value='security' className='p-3 text-xs text-muted-foreground'>
                    2단계 인증과 세션 만료 시간을 설정합니다.
                </TabsContent>
                <TabsContent value='billing' className='p-3 text-xs text-muted-foreground'>
                    결제 수단과 청구서 수신 주소를 관리합니다.
                </TabsContent>
            </Tabs>
        </section>
    </div>
)
