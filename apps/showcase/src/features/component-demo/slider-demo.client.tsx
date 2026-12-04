'use client'

import { useState, type FC } from 'react'
import { cn } from '@shared/lib/cn'
import { Slider } from '@shared/ui/slider'

const BUDGET_CAP = { min: 50, max: 500, step: 10, initial: 250 } as const

const LATENCY_ALERT = { min: 20, max: 500, step: 10, initial: [120, 300], thumbLabels: ['경고 시작', '경고 끝'] } as const

const EXPOSURE = { min: -50, max: 50, initial: 0 } as const

const LOCKED_INSTANCE_LIMIT = { min: 1, max: 20, value: 8 } as const

export const SliderDemo: FC = () => {
    const [budgetCap, setBudgetCap] = useState<number>(BUDGET_CAP.initial)
    const [latencyRange, setLatencyRange] = useState<number[]>([...LATENCY_ALERT.initial])
    const [exposure, setExposure] = useState<number>(EXPOSURE.initial)

    return (
        <div className='grid max-w-4xl gap-x-8 gap-y-6 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>단일 값 · 단계 10</p>
                <div className='flex items-center justify-between gap-3 text-xs'>
                    <span id='slider-demo-budget' className='font-medium text-foreground'>
                        월간 사용량 상한
                    </span>
                    <span className='text-foreground tabular-nums'>{budgetCap}만원</span>
                </div>
                <Slider
                    aria-labelledby='slider-demo-budget'
                    value={[budgetCap]}
                    onValueChange={(nextValues) => setBudgetCap(nextValues[0] ?? BUDGET_CAP.min)}
                    min={BUDGET_CAP.min}
                    max={BUDGET_CAP.max}
                    step={BUDGET_CAP.step}
                />
                <div className='flex justify-between text-2xs text-muted-foreground tabular-nums'>
                    <span>{BUDGET_CAP.min}</span>
                    <span>{BUDGET_CAP.max}</span>
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>범위 · 썸 두 개</p>
                <div className='flex items-center justify-between gap-3 text-xs'>
                    <span id='slider-demo-latency' className='font-medium text-foreground'>
                        P95 지연 경고 구간
                    </span>
                    <span className='text-foreground tabular-nums'>
                        {latencyRange[0]}~{latencyRange[1]}ms
                    </span>
                </div>
                <Slider
                    aria-labelledby='slider-demo-latency'
                    thumbLabels={LATENCY_ALERT.thumbLabels}
                    value={latencyRange}
                    onValueChange={setLatencyRange}
                    min={LATENCY_ALERT.min}
                    max={LATENCY_ALERT.max}
                    step={LATENCY_ALERT.step}
                    minStepsBetweenThumbs={1}
                />
                <div className='flex justify-between text-2xs text-muted-foreground tabular-nums'>
                    <span>{LATENCY_ALERT.min}</span>
                    <span>{LATENCY_ALERT.max}</span>
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>음수 범위 · 값 0은 흐리게</p>
                <div className='flex items-center justify-between gap-3 text-xs'>
                    <span id='slider-demo-exposure' className='font-medium text-foreground'>
                        노출 보정
                    </span>
                    <span className={cn('tabular-nums', exposure === 0 ? 'text-muted-foreground' : 'text-foreground')}>{exposure}</span>
                </div>
                <Slider
                    aria-labelledby='slider-demo-exposure'
                    value={[exposure]}
                    onValueChange={(nextValues) => setExposure(nextValues[0] ?? EXPOSURE.initial)}
                    min={EXPOSURE.min}
                    max={EXPOSURE.max}
                />
                <div className='flex justify-between text-2xs text-muted-foreground tabular-nums'>
                    <span>{EXPOSURE.min}</span>
                    <span>{EXPOSURE.max}</span>
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>비활성</p>
                <div className='flex items-center justify-between gap-3 text-xs'>
                    <span id='slider-demo-instance-limit' className='font-medium text-muted-foreground'>
                        최대 인스턴스 수 · Business 요금제 전용
                    </span>
                    <span className='text-muted-foreground tabular-nums'>{LOCKED_INSTANCE_LIMIT.value}</span>
                </div>
                <Slider
                    aria-labelledby='slider-demo-instance-limit'
                    defaultValue={[LOCKED_INSTANCE_LIMIT.value]}
                    min={LOCKED_INSTANCE_LIMIT.min}
                    max={LOCKED_INSTANCE_LIMIT.max}
                    disabled
                />
                <div className='flex justify-between text-2xs text-muted-foreground tabular-nums'>
                    <span>{LOCKED_INSTANCE_LIMIT.min}</span>
                    <span>{LOCKED_INSTANCE_LIMIT.max}</span>
                </div>
            </section>
        </div>
    )
}
