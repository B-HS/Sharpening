import type { FC } from 'react'
import { Copy } from 'lucide-react'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'

const SERVICES = [
    { id: 'service-1', name: 'api-gateway', status: '정상', variant: 'success', latencyMs: 42, errorCount: 0 },
    { id: 'service-2', name: 'billing-worker', status: '지연', variant: 'warning', latencyMs: 318, errorCount: 7 },
    { id: 'service-3', name: 'media-resizer', status: '중단', variant: 'destructive', latencyMs: 1204, errorCount: 1842 },
] as const

const COMMITS = [
    { id: 'commit-1', hash: '9f3a1c2', branch: 'main', message: '결제 재시도 간격 조정', author: '김서연' },
    { id: 'commit-2', hash: '4be07d8', branch: 'release/1.4', message: '헬스체크 경로 변경', author: '박지호' },
    { id: 'commit-3', hash: 'a21c9e5', branch: 'hotfix/media-limit', message: '이미지 리사이즈 한도 상향', author: '이도윤' },
] as const

const EMPTY_COLUMN_COUNT = 3

export const TableDemo: FC = () => (
    <div className='flex max-w-3xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>숫자 열 오른쪽 정렬 · 0은 muted</p>
            <div className='border border-border bg-card'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>서비스</TableHead>
                            <TableHead>상태</TableHead>
                            <TableHead className='text-right'>지연 시간</TableHead>
                            <TableHead className='text-right'>오류</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {SERVICES.map((service) => (
                            <TableRow key={service.id}>
                                <TableCell className='font-medium'>{service.name}</TableCell>
                                <TableCell>
                                    <Badge variant={service.variant}>{service.status}</Badge>
                                </TableCell>
                                <TableCell className='text-right'>{service.latencyMs.toLocaleString('ko-KR')}ms</TableCell>
                                <TableCell className={service.errorCount === 0 ? 'text-right text-muted-foreground' : 'text-right'}>
                                    {service.errorCount.toLocaleString('ko-KR')}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>고정폭 값 · 행 액션 · 좁은 화면에서는 표 안쪽 가로 스크롤</p>
            <div className='border border-border bg-card'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>커밋</TableHead>
                            <TableHead>브랜치</TableHead>
                            <TableHead>변경 내용</TableHead>
                            <TableHead>작성자</TableHead>
                            <TableHead className='w-10 px-2'>
                                <span className='sr-only'>작업</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {COMMITS.map((commit) => (
                            <TableRow key={commit.id}>
                                <TableCell className='font-mono text-2xs text-muted-foreground'>{commit.hash}</TableCell>
                                <TableCell className='text-muted-foreground'>{commit.branch}</TableCell>
                                <TableCell>{commit.message}</TableCell>
                                <TableCell className='text-muted-foreground'>{commit.author}</TableCell>
                                <TableCell className='w-10 px-2 text-center'>
                                    <Button variant='ghost' size='icon-xs' aria-label={`${commit.hash} 커밋 해시 복사`}>
                                        <Copy />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>빈 상태</p>
            <div className='border border-border bg-card'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>서비스</TableHead>
                            <TableHead>상태</TableHead>
                            <TableHead className='text-right'>지연 시간</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={EMPTY_COLUMN_COUNT} className='py-8 text-center text-muted-foreground'>
                                조건에 맞는 서비스가 없습니다.
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        </section>
    </div>
)
