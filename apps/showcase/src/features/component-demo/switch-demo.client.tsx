'use client'

import { useState, type FC } from 'react'
import { cn } from '@shared/lib/cn'
import { Label } from '@shared/ui/label'
import { Switch } from '@shared/ui/switch'

const SECURITY_SETTINGS = [
    {
        id: 'switch-demo-audit-log',
        title: '쓰기 작업 감사 기록',
        description: 'API 토큰 발급과 멤버 권한 변경을 즉시 기록합니다.',
        isDefaultChecked: true,
        isDisabled: false,
    },
    {
        id: 'switch-demo-failure-mail',
        title: '배포 실패 메일 알림',
        description: '프로덕션 배포가 실패하면 관리자에게 메일을 보냅니다.',
        isDefaultChecked: false,
        isDisabled: false,
    },
    {
        id: 'switch-demo-enforce-sso',
        title: 'SSO 로그인 강제',
        description: 'Business 요금제에서만 바꿀 수 있습니다.',
        isDefaultChecked: true,
        isDisabled: true,
    },
] as const

export const SwitchDemo: FC = () => {
    const [isMaintenanceMode, setIsMaintenanceMode] = useState(false)

    return (
        <div className='grid max-w-4xl gap-5 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>설정 목록 · 비활성 포함</p>
                <div className='divide-y divide-border border border-border bg-card'>
                    {SECURITY_SETTINGS.map((setting) => (
                        <div key={setting.id} className='flex items-center justify-between gap-3 p-3'>
                            <div className={cn('flex min-w-0 flex-col gap-1', setting.isDisabled && 'opacity-40')}>
                                <Label htmlFor={setting.id}>{setting.title}</Label>
                                <p className='text-2xs text-muted-foreground'>{setting.description}</p>
                            </div>
                            <Switch id={setting.id} defaultChecked={setting.isDefaultChecked} disabled={setting.isDisabled} />
                        </div>
                    ))}
                </div>
            </section>
            <div className='flex min-w-0 flex-col gap-5'>
                <section className='flex flex-col gap-2'>
                    <p className='text-2xs font-medium text-muted-foreground'>라벨 옆 배치 · 꺼짐 · 켜짐 · 비활성</p>
                    <div className='flex flex-wrap items-center gap-x-5 gap-y-3'>
                        <div className='flex items-center gap-2'>
                            <Switch id='switch-demo-preview-deploy' />
                            <Label htmlFor='switch-demo-preview-deploy'>프리뷰 배포</Label>
                        </div>
                        <div className='flex items-center gap-2'>
                            <Switch id='switch-demo-auto-scale' defaultChecked />
                            <Label htmlFor='switch-demo-auto-scale'>자동 확장</Label>
                        </div>
                        <div className='flex items-center gap-2'>
                            <Switch id='switch-demo-edge-cache' disabled />
                            <Label htmlFor='switch-demo-edge-cache'>엣지 캐시</Label>
                        </div>
                    </div>
                </section>
                <section className='flex flex-col gap-2'>
                    <p className='text-2xs font-medium text-muted-foreground'>제어 상태 · 카드 헤더 바</p>
                    <div className='border border-border bg-card'>
                        <div className='flex h-10 items-center justify-between gap-3 border-b border-border px-3'>
                            <span className='min-w-0 truncate text-xs font-semibold text-foreground'>api-gateway</span>
                            <div className='flex shrink-0 items-center gap-2'>
                                <Label htmlFor='switch-demo-maintenance' className='text-2xs text-muted-foreground'>
                                    점검 모드
                                </Label>
                                <Switch id='switch-demo-maintenance' checked={isMaintenanceMode} onCheckedChange={setIsMaintenanceMode} />
                            </div>
                        </div>
                        <p className='p-3 text-xs text-muted-foreground'>
                            {isMaintenanceMode
                                ? '점검 중입니다. 새 요청에 점검 안내 페이지를 응답합니다.'
                                : '정상 운영 중입니다. 모든 요청을 서비스로 전달합니다.'}
                        </p>
                    </div>
                </section>
            </div>
        </div>
    )
}
