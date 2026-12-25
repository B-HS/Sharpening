import type { FC } from 'react'
import { cn } from '../lib/cn'
import { formatLabel, resolveLabels, type SharpeningLabels } from '../lib/labels'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { Badge } from './badge'
import { LinkGroup, type LinkGroupItem } from './link-group'

const DEFAULT_LABELS: SharpeningLabels['userCard'] = { links: '{name} 링크' }

export type UserCardStat = {
    label: string
    value: string | number
}

export type UserCardProps = {
    name: string
    handle?: string
    roleLabel?: string
    bio?: string
    avatarSrc?: string
    avatarFallback?: string
    stats?: readonly UserCardStat[]
    links?: readonly LinkGroupItem[]
    labels?: Partial<SharpeningLabels['userCard']>
    className?: string
}

const getFallbackInitials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2)

export const UserCard: FC<UserCardProps> = ({ name, handle, roleLabel, bio, avatarSrc, avatarFallback, stats, links, labels, className }) => {
    const text = resolveLabels(DEFAULT_LABELS, labels)

    return (
        <section data-slot='user-card' className={cn('flex flex-col rounded-none border border-border bg-card p-0', className)}>
            <div className='flex items-start gap-3 p-4'>
                <Avatar className='size-11 shrink-0'>
                    {avatarSrc && <AvatarImage src={avatarSrc} alt={name} />}
                    <AvatarFallback>{avatarFallback ?? getFallbackInitials(name)}</AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <div className='flex flex-wrap items-center justify-between gap-x-2 gap-y-1'>
                        <h2 className='min-w-0 truncate text-sm font-semibold text-foreground'>{name}</h2>
                        {roleLabel && <Badge variant='outline'>{roleLabel}</Badge>}
                    </div>
                    {handle && <p className='truncate font-mono text-2xs text-muted-foreground'>{handle}</p>}
                    {bio && <p className='mt-1 text-xs leading-relaxed text-muted-foreground'>{bio}</p>}
                </div>
            </div>

            {stats && stats.length > 0 && (
                <dl className='grid auto-cols-fr grid-flow-col border-t border-border bg-muted/20'>
                    {stats.map((stat) => (
                        <div key={stat.label} className='flex min-w-0 flex-col gap-0.5 border-s border-border px-3 py-2 first:border-s-0'>
                            <dt className='sp-eyebrow truncate'>{stat.label}</dt>
                            <dd
                                className={cn(
                                    'truncate font-mono text-xs font-semibold tabular-nums',
                                    stat.value === 0 ? 'text-muted-foreground' : 'text-foreground',
                                )}>
                                {stat.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}

            {links && links.length > 0 && (
                <div className='h-9 border-t border-border bg-card'>
                    <LinkGroup links={links} variant='flush' aria-label={formatLabel(text.links, { name })} />
                </div>
            )}
        </section>
    )
}
