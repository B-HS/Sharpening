'use client'

import { useState, type FC } from 'react'
import { LocaleProvider } from '@shared/lib/locale'
import { Calendar } from '@shared/ui/calendar'

const INITIAL_RELEASE_DATE = new Date(2026, 11, 18)

const NEXT_QUARTER_MONTH = new Date(2027, 0, 1)

const ENGLISH_LABELS = {
    calendar: { previousMonth: 'Previous month', nextMonth: 'Next month', heading: '{yearMonth}', grid: '{yearMonth} calendar' },
}

const formatDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const CalendarDemo: FC = () => {
    const [releaseDate, setReleaseDate] = useState(INITIAL_RELEASE_DATE)
    const [reviewDate, setReviewDate] = useState<Date | undefined>(undefined)
    const [launchDate, setLaunchDate] = useState(INITIAL_RELEASE_DATE)

    return (
        <div className='flex flex-wrap items-start gap-x-6 gap-y-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>선택 날짜 제어</p>
                <Calendar selected={releaseDate} onSelect={setReleaseDate} />
                <p className='text-xs text-muted-foreground'>
                    정기 릴리스 <span className='text-foreground tabular-nums'>{formatDate(releaseDate)}</span>
                </p>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>표시 월 지정 · 선택 전</p>
                <Calendar defaultMonth={NEXT_QUARTER_MONTH} selected={reviewDate} onSelect={setReviewDate} />
                <p className='text-xs text-muted-foreground'>
                    보안 점검{' '}
                    {reviewDate ? <span className='text-foreground tabular-nums'>{formatDate(reviewDate)}</span> : '날짜를 고르지 않았습니다.'}
                </p>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>영어 · LocaleProvider</p>
                <div lang='en'>
                    <LocaleProvider locale='en' labels={ENGLISH_LABELS}>
                        <Calendar selected={launchDate} onSelect={setLaunchDate} />
                    </LocaleProvider>
                </div>
                <p className='text-xs text-muted-foreground'>
                    해외 출시 <span className='text-foreground tabular-nums'>{formatDate(launchDate)}</span>
                </p>
            </section>
        </div>
    )
}
