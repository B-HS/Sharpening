import Link from 'next/link'
import { Archive } from 'lucide-react'
import type { FC } from 'react'
import { DEPLOYMENT_RECORDS, RESOURCE_QUOTAS, THROUGHPUT_SERIES } from '@entities/deployment/deployment.constant'
import { ConsoleHeaderActions } from '@features/paas-console/console-header-actions.client'
import { ConsoleShell } from '@features/paas-console/console-shell.client'
import { DeploymentExplorer } from '@features/paas-console/deployment-explorer.client'
import { ObservabilityPanel } from '@features/paas-console/observability-panel.client'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@shared/ui/breadcrumb'
import { Button } from '@shared/ui/button'
import { Chart } from '@shared/ui/chart'
import { Empty } from '@shared/ui/empty'
import { Progress } from '@shared/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'

export const PaasConsole: FC = () => (
    <ConsoleShell
        headerTitleSlot={
            <div className='flex min-w-0 items-center gap-3'>
                <h1 className='truncate text-sm font-semibold text-foreground'>PaaS 배포·관측 콘솔</h1>
                <Breadcrumb className='hidden md:block'>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink asChild>
                                <Link href='/'>Sharpening</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>production</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </div>
        }
        headerActionsSlot={<ConsoleHeaderActions />}>
        <section
            id='overview'
            aria-label='핵심 인프라 지표'
            className='grid grid-cols-1 gap-px border-b border-border bg-border xs:grid-cols-2 xl:grid-cols-4'>
            <div className='bg-card p-3'>
                <h2 className='sp-micro-label'>가동률 (SLA)</h2>
                <p className='mt-1 text-2xl font-semibold tabular-nums'>99.98%</p>
                <Progress value={99} className='mt-2' />
            </div>
            <div className='bg-card p-3'>
                <h2 className='sp-micro-label'>초당 요청 (RPS)</h2>
                <p className='mt-1 text-2xl font-semibold tabular-nums'>9,200</p>
                <p className='mt-1 text-2xs text-muted-foreground'>3개 리전 합산 실시간 집계</p>
            </div>
            <div className='bg-card p-3'>
                <h2 className='sp-micro-label'>활성 컨테이너</h2>
                <p className='mt-1 text-2xl font-semibold tabular-nums'>48 / 64</p>
                <Progress value={75} className='mt-2' />
            </div>
            <div className='bg-card p-3'>
                <h2 className='sp-micro-label'>서비스별 처리량</h2>
                <div className='mt-2'>
                    <Chart data={THROUGHPUT_SERIES} ariaLabel='서비스별 초당 요청 수' />
                </div>
            </div>
        </section>

        <Tabs defaultValue='deployments' className='flex min-h-0 flex-1 flex-col'>
            <TabsList>
                <TabsTrigger value='deployments'>배포 현황 ({DEPLOYMENT_RECORDS.length})</TabsTrigger>
                <TabsTrigger value='observability'>관측</TabsTrigger>
                <TabsTrigger value='quota'>리소스 할당</TabsTrigger>
                <TabsTrigger value='archived'>보관 정책</TabsTrigger>
            </TabsList>

            <TabsContent value='deployments' className='flex flex-1 flex-col'>
                <div className='grid flex-1 grid-cols-1 2xl:grid-cols-12'>
                    <div className='flex flex-col 2xl:col-span-8 2xl:border-e 2xl:border-border'>
                        <DeploymentExplorer records={DEPLOYMENT_RECORDS} />
                    </div>
                    <aside aria-label='실시간 리소스 할당 요약' className='hidden flex-col justify-between bg-card 2xl:col-span-4 2xl:flex'>
                        <div>
                            <div className='flex h-9 items-center justify-between border-b border-border px-3'>
                                <span className='sp-micro-label'>클러스터 리소스 할당 (LIVE QUOTA)</span>
                                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>ap-northeast-2</span>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Resource</TableHead>
                                        <TableHead className='text-end'>Used</TableHead>
                                        <TableHead className='text-end'>Limit</TableHead>
                                        <TableHead className='text-end'>Unit</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {RESOURCE_QUOTAS.map((quota) => (
                                        <TableRow key={quota.id}>
                                            <TableCell className='font-medium'>{quota.resource}</TableCell>
                                            <TableCell
                                                className={
                                                    quota.used === 0
                                                        ? 'text-end font-mono text-muted-foreground tabular-nums'
                                                        : 'text-end font-mono tabular-nums'
                                                }>
                                                {quota.used}
                                            </TableCell>
                                            <TableCell className='text-end font-mono tabular-nums'>{quota.limit}</TableCell>
                                            <TableCell className='text-end font-mono text-muted-foreground'>{quota.unit}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                        <div className='border-t border-border bg-muted/20 p-3 text-2xs text-muted-foreground'>
                            할당량 상향은 워크스페이스 설정의 월간 사용량 상한과 실시간 연동됩니다.
                        </div>
                    </aside>
                </div>
            </TabsContent>

            <TabsContent value='observability' className='flex-1 bg-card p-0'>
                <ObservabilityPanel />
            </TabsContent>

            <TabsContent value='quota' id='quota' className='flex-1 bg-card p-0'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Resource</TableHead>
                            <TableHead className='text-end'>Used</TableHead>
                            <TableHead className='text-end'>Limit</TableHead>
                            <TableHead className='text-end'>Unit</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {RESOURCE_QUOTAS.map((quota) => (
                            <TableRow key={quota.id}>
                                <TableCell className='font-medium'>{quota.resource}</TableCell>
                                <TableCell
                                    className={
                                        quota.used === 0 ? 'text-end font-mono text-muted-foreground tabular-nums' : 'text-end font-mono tabular-nums'
                                    }>
                                    {quota.used}
                                </TableCell>
                                <TableCell className='text-end font-mono tabular-nums'>{quota.limit}</TableCell>
                                <TableCell className='text-end font-mono text-muted-foreground'>{quota.unit}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <p className='border-t border-border p-3 text-2xs text-muted-foreground'>
                    할당량 상향은 워크스페이스 설정의 월간 사용량 상한과 연동됩니다.
                </p>
            </TabsContent>

            <TabsContent value='archived' id='logs' className='flex-1 bg-card'>
                <Empty
                    icon={<Archive className='size-6' />}
                    title='보관된 릴리스 아티팩트가 없습니다'
                    description='30일이 경과한 비활성 프리뷰 빌드는 일일 배치에서 자동 정리됩니다.'
                    action={
                        <Button asChild variant='outline' size='sm'>
                            <Link href='/examples/workspace-settings'>보관 및 보안 설정 이동</Link>
                        </Button>
                    }
                />
            </TabsContent>
        </Tabs>
    </ConsoleShell>
)
