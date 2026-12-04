import type { FC } from 'react'
import { Label } from '@shared/ui/label'
import { RadioGroup, RadioGroupItem } from '@shared/ui/radio-group'

const NOTIFICATION_LEVELS = [
    { value: 'all', label: '모든 배포 알림' },
    { value: 'failed', label: '실패한 배포만' },
    { value: 'none', label: '받지 않음' },
] as const

const DEPLOY_REGIONS = [
    { value: 'ap-northeast-2', label: '서울', isDisabled: false },
    { value: 'ap-northeast-1', label: '도쿄', isDisabled: false },
    { value: 'us-east-1', label: '버지니아 · 점검 중', isDisabled: true },
] as const

const PLAN_TIERS = [
    { value: 'starter', name: 'Starter', description: '개인 프로젝트 · 멤버 3명', monthlyPrice: 0 },
    { value: 'pro', name: 'Pro', description: '팀 워크스페이스 · 멤버 20명', monthlyPrice: 49000 },
    { value: 'business', name: 'Business', description: '감사 로그 · SSO · 멤버 무제한', monthlyPrice: 190000 },
] as const

const PRICE_FORMATTER = new Intl.NumberFormat('ko-KR')

export const RadioGroupDemo: FC = () => (
    <div className='flex max-w-3xl flex-col gap-5'>
        <div className='grid gap-5 sm:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 · 세로 목록</p>
                <p id='radio-group-demo-notification' className='text-xs font-medium text-foreground'>
                    배포 알림
                </p>
                <RadioGroup defaultValue='failed' aria-labelledby='radio-group-demo-notification'>
                    {NOTIFICATION_LEVELS.map((level) => (
                        <div key={level.value} className='flex items-center gap-2'>
                            <RadioGroupItem value={level.value} id={`radio-group-demo-notification-${level.value}`} />
                            <Label htmlFor={`radio-group-demo-notification-${level.value}`} className='font-normal'>
                                {level.label}
                            </Label>
                        </div>
                    ))}
                </RadioGroup>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>가로 배치 · 항목 비활성 · 그룹 비활성</p>
                <p id='radio-group-demo-region' className='text-xs font-medium text-foreground'>
                    기본 배포 리전
                </p>
                <RadioGroup
                    defaultValue='ap-northeast-2'
                    orientation='horizontal'
                    aria-labelledby='radio-group-demo-region'
                    className='flex flex-wrap gap-x-4 gap-y-2'>
                    {DEPLOY_REGIONS.map((region) => (
                        <div key={region.value} className='flex items-center gap-2'>
                            <RadioGroupItem
                                value={region.value}
                                id={`radio-group-demo-region-${region.value}`}
                                disabled={region.isDisabled}
                                className='peer'
                            />
                            <Label htmlFor={`radio-group-demo-region-${region.value}`} className='font-normal'>
                                {region.label}
                            </Label>
                        </div>
                    ))}
                </RadioGroup>
                <p id='radio-group-demo-locked' className='text-xs font-medium text-foreground'>
                    빌드 캐시 보존 기간
                </p>
                <RadioGroup
                    defaultValue='7d'
                    orientation='horizontal'
                    disabled
                    aria-labelledby='radio-group-demo-locked'
                    className='flex flex-wrap gap-x-4 gap-y-2'>
                    <div className='flex items-center gap-2'>
                        <RadioGroupItem value='7d' id='radio-group-demo-locked-7d' className='peer' />
                        <Label htmlFor='radio-group-demo-locked-7d' className='font-normal tabular-nums'>
                            7일
                        </Label>
                    </div>
                    <div className='flex items-center gap-2'>
                        <RadioGroupItem value='30d' id='radio-group-demo-locked-30d' className='peer' />
                        <Label htmlFor='radio-group-demo-locked-30d' className='font-normal tabular-nums'>
                            30일
                        </Label>
                    </div>
                </RadioGroup>
            </section>
        </div>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>카드 선택지 · 모바일 세로, sm 이상 가로</p>
            <p id='radio-group-demo-plan' className='text-xs font-medium text-foreground'>
                요금제
            </p>
            <RadioGroup defaultValue='pro' aria-labelledby='radio-group-demo-plan' className='grid-cols-1 sm:grid-cols-3'>
                {PLAN_TIERS.map((plan) => (
                    <label
                        key={plan.value}
                        className='flex min-w-0 cursor-pointer items-start gap-2.5 border border-border bg-card p-3 transition-colors hover:bg-muted/40 has-[[data-state=checked]]:bg-muted/40'>
                        <RadioGroupItem value={plan.value} className='mt-px' />
                        <span className='flex min-w-0 flex-col gap-1'>
                            <span className='text-xs leading-none font-semibold text-foreground'>{plan.name}</span>
                            <span className='text-2xs text-muted-foreground'>{plan.description}</span>
                            <span className='text-xs text-foreground'>
                                월{' '}
                                <span className={plan.monthlyPrice === 0 ? 'text-muted-foreground tabular-nums' : 'tabular-nums'}>
                                    {PRICE_FORMATTER.format(plan.monthlyPrice)}
                                </span>
                                원
                            </span>
                        </span>
                    </label>
                ))}
            </RadioGroup>
        </section>
    </div>
)
