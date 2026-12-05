import type { FC } from 'react'
import { CircleCheck, CircleX, Info, Lock, RefreshCw, Rocket, TriangleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert'
import { Button } from '@shared/ui/button'

const ALERT_SAMPLES = [
    {
        variant: 'default',
        icon: Rocket,
        title: '프리뷰 배포가 준비되었습니다',
        description: 'main 브랜치의 최신 커밋으로 preview 환경을 갱신했습니다.',
    },
    {
        variant: 'info',
        icon: Info,
        title: '빌드 대기열 점검 예정',
        description: '12월 6일 02:00부터 30분 동안 새 빌드가 대기열에 머뭅니다.',
    },
    {
        variant: 'success',
        icon: CircleCheck,
        title: '도메인 연결 완료',
        description: 'console.sharpening.dev 의 SSL 인증서를 발급했습니다.',
    },
    {
        variant: 'warning',
        icon: TriangleAlert,
        title: 'billing-worker 응답 지연',
        description: 'P95 지연이 142ms로 임계치(100ms)를 넘었습니다.',
    },
    {
        variant: 'destructive',
        icon: CircleX,
        title: '빌드 실패',
        description: '타입 검사 단계에서 오류 3건이 발생해 배포를 중단했습니다.',
    },
] as const

export const AlertDemo: FC = () => (
    <div className='flex max-w-2xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>변형</p>
            <div className='flex flex-col gap-2'>
                {ALERT_SAMPLES.map(({ variant, icon: Icon, title, description }) => (
                    <Alert key={variant} variant={variant}>
                        <AlertTitle>
                            <Icon />
                            {title}
                        </AlertTitle>
                        <AlertDescription>{description}</AlertDescription>
                    </Alert>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>제목만 · 오류와 재시도</p>
            <div className='flex flex-col gap-2'>
                <Alert variant='info'>
                    <AlertTitle>
                        <Lock />이 문서는 읽기 전용으로 열렸습니다
                    </AlertTitle>
                </Alert>
                <Alert variant='destructive'>
                    <AlertTitle>배포 목록을 불러오지 못했습니다</AlertTitle>
                    <AlertDescription>관측 게이트웨이 응답 시간이 초과되었습니다. 네트워크 상태를 확인한 뒤 다시 시도하세요.</AlertDescription>
                    <div className='mt-1'>
                        <Button variant='outline' size='xs'>
                            <RefreshCw />
                            다시 시도
                        </Button>
                    </div>
                </Alert>
            </div>
        </section>
    </div>
)
