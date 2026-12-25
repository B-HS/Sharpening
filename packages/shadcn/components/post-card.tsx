import type { FC } from 'react'
import { cn } from '../lib/cn'
import { formatLabel, resolveLabels, type SharpeningLabels } from '../lib/labels'
import { Badge } from './badge'
import { Marker } from './marker'

const DEFAULT_LABELS: SharpeningLabels['postCard'] = { notice: 'NOTICE', hiddenTitle: '[숨김] {title}' }

export type PostCardProps = {
    title: string
    href: string
    category: string
    updatedAt: string
    excerpt?: string
    readTimeLabel?: string
    tags?: readonly string[]
    isNotice?: boolean
    isHidden?: boolean
    labels?: Partial<SharpeningLabels['postCard']>
    className?: string
}

export const PostCard: FC<PostCardProps> = ({
    title,
    href,
    category,
    updatedAt,
    excerpt,
    readTimeLabel,
    tags = [],
    isNotice = false,
    isHidden = false,
    labels,
    className,
}) => {
    const text = resolveLabels(DEFAULT_LABELS, labels)

    return (
        <article
            data-slot='post-card'
            data-notice={isNotice}
            className={cn(
                'flex flex-col justify-between rounded-none border border-border bg-card p-0 transition-colors duration-150 ease-standard hover:bg-[color-mix(in_oklab,var(--sp-muted)_35%,var(--sp-card))]',
                isNotice && 'bg-[color-mix(in_oklab,var(--sp-muted)_25%,var(--sp-card))]',
                isHidden && '*:opacity-50',
                className,
            )}>
            <a
                href={href}
                className='flex flex-1 flex-col gap-2 p-4 outline-none focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring'>
                <header className='flex items-center justify-between gap-2'>
                    <div className='flex min-w-0 items-center gap-2'>
                        <Badge variant={isNotice ? 'signal' : 'secondary'}>{category}</Badge>
                        {isNotice && <Marker tone='signal' label={text.notice} />}
                    </div>
                    <div className='flex shrink-0 items-center gap-2 font-mono text-2xs text-muted-foreground tabular-nums'>
                        {readTimeLabel && <span>{readTimeLabel}</span>}
                        <time dateTime={updatedAt}>{updatedAt}</time>
                    </div>
                </header>

                <h3 className='line-clamp-2 text-sm leading-snug font-semibold text-foreground'>
                    {isHidden ? formatLabel(text.hiddenTitle, { title }) : title}
                </h3>

                {excerpt && <p className='line-clamp-2 text-xs leading-relaxed text-muted-foreground'>{excerpt}</p>}
            </a>

            {tags.length > 0 && (
                <footer className='flex flex-wrap items-center gap-1.5 border-t border-border bg-muted/20 px-4 py-2'>
                    {tags.map((tag) => (
                        <span key={tag} className='font-mono text-3xs text-muted-foreground'>
                            #{tag}
                        </span>
                    ))}
                </footer>
            )}
        </article>
    )
}
