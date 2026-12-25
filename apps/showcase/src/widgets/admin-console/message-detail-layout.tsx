import type { FC, ReactNode } from 'react'
import { cn } from '@shared/lib/cn'

const BAR_SUBJECT_MAX_LENGTH = 14

const META_CELL_CLASS = 'grid h-9 grid-cols-[4.25rem_minmax(0,1fr)] items-center border-b border-border bg-card px-3 text-xs'
const META_TWO_LINE_CLASS = 'lg:max-3xl:h-14 lg:max-3xl:grid-cols-1 lg:max-3xl:content-center lg:max-3xl:gap-y-0.5 lg:max-3xl:pt-0.5'

type MessageDetailLayoutProps = {
    subject: string
    sender: ReactNode
    recipients: ReactNode
    receivedAt: ReactNode
    body: ReactNode
    children?: ReactNode
}

export const MessageDetailLayout: FC<MessageDetailLayoutProps> = ({ subject, sender, recipients, receivedAt, body, children }) => {
    const metaCells = [
        { label: '보낸 사람', value: sender, className: cn(META_TWO_LINE_CLASS, 'xl:border-e') },
        { label: '받는 사람', value: recipients, className: cn(META_TWO_LINE_CLASS, '3xl:border-e') },
        { label: '받은 시각', value: receivedAt, className: 'lg:max-3xl:order-first xl:max-3xl:col-span-2' },
    ]

    return (
        <>
            <dl className='grid xl:grid-cols-2 3xl:grid-cols-3'>
                {metaCells.map(({ label, value, className }) => (
                    <div key={label} className={cn(META_CELL_CLASS, className)}>
                        <dt className='leading-4 text-muted-foreground lg:max-3xl:text-2xs lg:max-3xl:leading-4'>{label}</dt>
                        <dd className='flex h-5 min-w-0 items-center gap-2'>{value}</dd>
                    </div>
                ))}
            </dl>
            <div className='-mb-px flex flex-1 flex-col 3xl:grid 3xl:grid-cols-2'>
                <section aria-label='본문' className='border-b border-border bg-card px-3 pt-4 pb-3.75'>
                    <div className='flex max-w-2xl flex-col gap-3'>
                        {subject.length > BAR_SUBJECT_MAX_LENGTH && (
                            <p aria-hidden='true' className='mb-1 text-base leading-6 font-semibold xl:hidden'>
                                {subject}
                            </p>
                        )}
                        {body}
                    </div>
                </section>
                <div className='flex min-w-0 flex-col 3xl:border-s 3xl:border-border'>{children}</div>
            </div>
        </>
    )
}
