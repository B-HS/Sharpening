'use client'

import type { FC } from 'react'
import { toast } from 'sonner'
import { Button } from '@shared/ui/button'

const DEPLOYMENT_NAME = 'sharpening-console'

const DEPLOYMENT_REGION = 'ap-northeast-2'

const DEPLOY_DELAY_MS = 1800

export const ToastDemo: FC = () => {
    const handleDeployWithProgress = () => {
        const deployment = new Promise<string>((resolve) => {
            setTimeout(() => resolve(DEPLOYMENT_NAME), DEPLOY_DELAY_MS)
        })

        toast.promise(deployment, {
            loading: '배포를 시작하는 중입니다',
            success: (name) => `${name} 배포를 시작했습니다`,
            error: '배포를 시작하지 못했습니다',
        })
    }

    return (
        <div className='flex flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>의미 색상</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <Button variant='outline' onClick={() => toast('초안을 저장했습니다')}>
                        default
                    </Button>
                    <Button variant='outline' onClick={() => toast.success('배포를 완료했습니다')}>
                        success
                    </Button>
                    <Button variant='outline' onClick={() => toast.error('빌드에 실패했습니다')}>
                        error
                    </Button>
                    <Button variant='outline' onClick={() => toast.warning('사용량이 한도의 90%에 도달했습니다')}>
                        warning
                    </Button>
                    <Button variant='outline' onClick={() => toast.info('새 버전이 준비되었습니다')}>
                        info
                    </Button>
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>설명 · 동작 버튼</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <Button
                        variant='outline'
                        onClick={() => toast.success('배포를 완료했습니다', { description: `${DEPLOYMENT_NAME} · ${DEPLOYMENT_REGION}` })}>
                        설명 포함
                    </Button>
                    <Button
                        variant='outline'
                        onClick={() =>
                            toast('워크스페이스에서 멤버를 제거했습니다', {
                                action: { label: '실행 취소', onClick: () => toast.success('멤버를 다시 추가했습니다') },
                            })
                        }>
                        실행 취소 동작
                    </Button>
                    <Button
                        variant='outline'
                        onClick={() =>
                            toast.warning('저장 안 된 문서 3개', {
                                description: '나가면 변경 내용을 잃습니다.',
                                action: { label: '저장', onClick: () => toast.success('문서를 저장했습니다') },
                                cancel: { label: '무시', onClick: () => toast.dismiss() },
                            })
                        }>
                        동작과 취소
                    </Button>
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>진행 상태 · 닫기</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <Button onClick={handleDeployWithProgress}>배포 시작</Button>
                    <Button variant='ghost' onClick={() => toast.dismiss()}>
                        모두 닫기
                    </Button>
                </div>
            </section>
        </div>
    )
}
