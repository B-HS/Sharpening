import type { FC } from 'react'
import { Bubble } from '@shared/ui/bubble'
import { Marker } from '@shared/ui/marker'

const DEPLOY_STEPS = [
    { id: 'step-1', tone: 'success', label: '빌드 완료' },
    { id: 'step-2', tone: 'success', label: '스모크 테스트 통과' },
    { id: 'step-3', tone: 'warning', label: '카나리 트래픽 5% 대기' },
] as const

export const BubbleDemo: FC = () => (
    <div className='flex max-w-2xl min-w-0 flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>roleVariant · system / user / assistant</p>
            <div className='flex min-w-0 flex-col gap-2'>
                <Bubble roleVariant='system'>워크스페이스 production 에 연결되었습니다 · region=ap-northeast-2</Bubble>
                <Bubble roleVariant='user' className='self-end'>
                    어제 오후 배포가 롤백된 원인을 정리해 줘.
                </Bubble>
                <Bubble roleVariant='assistant'>
                    14:32 배포에서 헬스체크가 3회 연속 실패해 자동 롤백되었습니다. 신규 환경 변수{' '}
                    <span className='font-mono text-2xs'>DATABASE_URL</span> 이 누락된 것이 원인입니다.
                </Bubble>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>합성 · 안쪽에 다른 컴포넌트와 긴 문자열</p>
            <div className='flex min-w-0 flex-col gap-2'>
                <Bubble roleVariant='assistant' className='flex flex-col gap-2'>
                    <p>배포 파이프라인 진행 상황입니다.</p>
                    <ul className='flex flex-col gap-1.5'>
                        {DEPLOY_STEPS.map((step) => (
                            <li key={step.id}>
                                <Marker tone={step.tone} label={step.label} />
                            </li>
                        ))}
                    </ul>
                </Bubble>
                <Bubble roleVariant='user' className='self-end break-all'>
                    https://console.example.com/workspaces/acme-platform/deployments/dpl_8f3a21c9/logs?level=error
                </Bubble>
            </div>
        </section>
    </div>
)
