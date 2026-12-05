import type { FC } from 'react'
import { Badge } from '@shared/ui/badge'
import { Marker } from '@shared/ui/marker'
import { Message } from '@shared/ui/message'

export const MessageDemo: FC = () => (
    <div className='flex max-w-2xl min-w-0 flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>roleVariant · system / user / assistant</p>
            <div className='flex min-w-0 flex-col gap-3'>
                <Message author='System' timestamp='09:41:02' roleVariant='system'>
                    워크스페이스 acme-platform 의 배포 권한이 확인되었습니다.
                </Message>
                <Message author='김서연' timestamp='09:41:15' roleVariant='user'>
                    스테이징에 올라간 최신 빌드의 변경 사항을 요약해 줘.
                </Message>
                <Message author='Sharpening Agent' timestamp='09:41:18'>
                    최신 빌드는 결제 모듈의 재시도 정책과 대시보드 로딩 상태를 수정했습니다. 마이그레이션은 포함되어 있지 않습니다.
                </Message>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>footer · 상태 요약과 보조 동작</p>
            <Message
                author='Sharpening Agent'
                timestamp='09:42:07'
                footer={
                    <>
                        <Badge variant='success'>검증 통과</Badge>
                        <Marker tone='warning' label='경고 2건' />
                        <button type='button' className='ms-auto text-2xs text-muted-foreground underline underline-offset-4'>
                            로그 보기
                        </button>
                    </>
                }>
                <div className='flex flex-col gap-2'>
                    <p>릴리스 점검을 마쳤습니다. 배포 전에 확인할 항목이 있습니다.</p>
                    <ul className='flex list-disc flex-col gap-1 ps-4 text-muted-foreground'>
                        <li>환경 변수 2개가 production 에만 설정되어 있습니다.</li>
                        <li>
                            이전 버전 대비 번들 크기가 <span className='font-mono text-foreground tabular-nums'>38 KB</span> 늘었습니다.
                        </li>
                    </ul>
                </div>
            </Message>
        </section>
    </div>
)
