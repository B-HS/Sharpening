'use client'

import { useState, type FC } from 'react'
import { Button } from '@shared/ui/button'
import { DatePicker } from '@shared/ui/date-picker'

const INITIAL_DEPLOY_DATE = new Date(2026, 11, 18)

const INITIAL_LOG_DATE = new Date(2026, 11, 4)

const CONTRACT_END_DATE = new Date(2027, 2, 31)

const INITIAL_INSPECTION_DATE = new Date(2026, 11, 21)

const WEEKEND_DAYS: readonly number[] = [0, 6]

const SIZES = ['sm', 'default', 'lg'] as const

type DatePickerDemoSize = (typeof SIZES)[number]

const isWeekend = (date: Date) => WEEKEND_DAYS.includes(date.getDay())

export const DatePickerDemo: FC = () => {
    const [deployDate, setDeployDate] = useState(INITIAL_DEPLOY_DATE)
    const [isScheduled, setIsScheduled] = useState(false)
    const [dueDateBySize, setDueDateBySize] = useState<Partial<Record<DatePickerDemoSize, Date>>>({})
    const [logDate, setLogDate] = useState(INITIAL_LOG_DATE)
    const [inspectionDate, setInspectionDate] = useState<Date | undefined>(INITIAL_INSPECTION_DATE)

    return (
        <div className='grid max-w-4xl gap-x-8 gap-y-5 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 · 같은 행 버튼</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <DatePicker
                        ariaLabel='배포 예정일'
                        value={deployDate}
                        onChange={(nextDate) => {
                            setDeployDate(nextDate)
                            setIsScheduled(false)
                        }}
                    />
                    <Button onClick={() => setIsScheduled(true)}>배포 예약</Button>
                </div>
                <p className='text-xs text-muted-foreground'>
                    {isScheduled ? '선택한 날짜 오전 10시에 프로덕션 배포를 예약했습니다.' : '날짜를 고른 뒤 배포를 예약하세요.'}
                </p>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>비활성</p>
                <DatePicker ariaLabel='계약 종료일' value={CONTRACT_END_DATE} disabled />
                <p className='text-xs text-muted-foreground'>계약 종료일은 영업 담당자만 바꿀 수 있습니다.</p>
            </section>
            <section className='flex min-w-0 flex-col gap-2 lg:col-span-2'>
                <p className='text-2xs font-medium text-muted-foreground'>크기 · 선택 전 안내 문구</p>
                <div className='flex flex-wrap items-center gap-2'>
                    {SIZES.map((size) => (
                        <DatePicker
                            key={size}
                            size={size}
                            ariaLabel={`마감일 · ${size}`}
                            value={dueDateBySize[size]}
                            onChange={(nextDate) => setDueDateBySize((previous) => ({ ...previous, [size]: nextDate }))}
                            placeholder='마감일 선택'
                        />
                    ))}
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2 lg:col-span-2'>
                <p className='text-2xs font-medium text-muted-foreground'>바 안 셀 · 한쪽 선만</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>감사 로그</span>
                    <DatePicker
                        size='bar'
                        ariaLabel='감사 로그 기준일'
                        value={logDate}
                        onChange={setLogDate}
                        className='shrink-0 border-s border-border'
                    />
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2 lg:col-span-2'>
                <p className='text-2xs font-medium text-muted-foreground'>직접 입력 · 오늘 표시 · 고를 수 없는 날</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <DatePicker
                        hasDateInput
                        hasTodayMark
                        dateFormat='YYYY.MM.DD'
                        ariaLabel='정기 점검일'
                        value={inspectionDate}
                        onChange={setInspectionDate}
                        onClear={() => setInspectionDate(undefined)}
                        isDateDisabled={isWeekend}
                    />
                </div>
                <p className='text-xs text-muted-foreground'>
                    20270315처럼 숫자만 적어도 됩니다. 주말은 고를 수 없고, 입력 줄을 비우면 선택을 지웁니다.
                </p>
            </section>
        </div>
    )
}
