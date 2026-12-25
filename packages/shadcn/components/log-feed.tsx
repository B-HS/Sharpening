'use client'

import { useEffect, useRef, useState, type FC } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { cn } from '../lib/cn'
import { formatLabel, formatLabelParts, type SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from './alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { Button } from './button'
import { Empty } from './empty'
import { ImageLightbox, type LightboxImageItem } from './image-lightbox'
import { MediaImage } from './media-image'
import { Spinner } from './spinner'
import { Textarea } from './textarea'

const DEFAULT_LABELS: SharpeningLabels['logFeed'] = {
    bodyPlaceholder: '작업 로그나 짧은 메모를 기록하세요...',
    characterCount: '{count} chars',
    submit: '로그 기록',
    emptyTitle: '기록된 마이크로 로그가 없습니다',
    emptyDescription: '새 작업 메모를 남기면 시간순 피드가 생성됩니다.',
    deleteEntry: '로그 삭제',
    openImage: '{name} 크게 보기',
    untitledImage: '이미지',
    loadMore: '더 불러오기',
    loading: '불러오는 중',
    deleteTitle: '로그 삭제',
    deleteDescription: '이 작업 로그를 영구적으로 삭제하시겠습니까?',
    cancelDelete: '취소',
    confirmDelete: '삭제',
}

type LogFeedImage = Omit<LightboxImageItem, 'previewUrl' | 'status'>

export type LogFeedEntry = {
    id: string
    authorName: string
    authorAvatar?: string
    createdAtLabel: string
    body: string
    images?: readonly LogFeedImage[]
}

export type LogFeedProps = {
    entries: readonly LogFeedEntry[]
    canWrite?: boolean
    canDelete?: boolean
    hasMore?: boolean
    isLoadingMore?: boolean
    onCreateEntry?: (body: string) => void
    onDeleteEntry?: (id: string) => void
    onLoadMore?: () => void
    labels?: Partial<SharpeningLabels['logFeed']>
    className?: string
}

const getInitials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2)

export const LogFeed: FC<LogFeedProps> = ({
    entries,
    canWrite = false,
    canDelete = false,
    hasMore = false,
    isLoadingMore = false,
    onCreateEntry,
    onDeleteEntry,
    onLoadMore,
    labels,
    className,
}) => {
    const sentinelRef = useRef<HTMLDivElement>(null)
    const [draft, setDraft] = useState('')
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
    const [lightboxState, setLightboxState] = useState<{
        isOpen: boolean
        images: readonly LogFeedImage[]
        initialIndex: number
    }>({
        isOpen: false,
        images: [],
        initialIndex: 0,
    })
    const text = useLabels('logFeed', DEFAULT_LABELS, labels)

    const handlePublish = () => {
        const trimmed = draft.trim()
        if (!trimmed || !onCreateEntry) {
            return
        }

        onCreateEntry(trimmed)
        setDraft('')
    }

    const handleConfirmDelete = () => {
        if (pendingDeleteId && onDeleteEntry) {
            onDeleteEntry(pendingDeleteId)
        }
        setPendingDeleteId(null)
    }

    useEffect(() => {
        const target = sentinelRef.current
        if (!target || !hasMore || isLoadingMore || !onLoadMore || typeof IntersectionObserver === 'undefined') {
            return
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    onLoadMore()
                }
            },
            { threshold: 0.1 },
        )

        observer.observe(target)
        return () => observer.disconnect()
    }, [hasMore, isLoadingMore, onLoadMore])

    return (
        <section data-slot='log-feed' className={cn('flex flex-col border border-border bg-card p-0', className)}>
            {canWrite && (
                <div className='flex flex-col gap-2 border-b border-border bg-muted/15 p-4'>
                    <Textarea
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder={text.bodyPlaceholder}
                        rows={2}
                        className='min-h-16 resize-none bg-card'
                    />
                    <div className='flex items-center justify-between gap-2'>
                        <span className='font-mono text-3xs text-muted-foreground tabular-nums'>
                            {formatLabelParts(text.characterCount, { count: draft.length })}
                        </span>
                        <Button type='button' size='sm' variant='signal' disabled={!draft.trim()} onClick={handlePublish}>
                            <Send className='size-3' />
                            <span>{text.submit}</span>
                        </Button>
                    </div>
                </div>
            )}

            {entries.length === 0 ? (
                <Empty title={text.emptyTitle} description={text.emptyDescription} className='flex-1' />
            ) : (
                <div className='flex flex-col'>
                    {entries.map((entry) => (
                        <article key={entry.id} className='flex flex-col gap-2.5 border-b border-border p-4 last:border-b-0'>
                            <header className='flex items-center justify-between gap-2'>
                                <div className='flex min-w-0 items-center gap-2.5'>
                                    <Avatar className='size-8 shrink-0'>
                                        {entry.authorAvatar && <AvatarImage src={entry.authorAvatar} alt={entry.authorName} />}
                                        <AvatarFallback>{getInitials(entry.authorName)}</AvatarFallback>
                                    </Avatar>
                                    <div className='flex min-w-0 flex-col'>
                                        <span className='truncate text-xs font-semibold text-foreground'>{entry.authorName}</span>
                                        <time className='font-mono text-3xs text-muted-foreground tabular-nums'>{entry.createdAtLabel}</time>
                                    </div>
                                </div>

                                {canDelete && onDeleteEntry && (
                                    <Button
                                        type='button'
                                        variant='ghost'
                                        size='icon-xs'
                                        aria-label={text.deleteEntry}
                                        onClick={() => setPendingDeleteId(entry.id)}>
                                        <Trash2 className='size-3.5 text-muted-foreground' />
                                    </Button>
                                )}
                            </header>

                            {entry.images && entry.images.length > 0 && (
                                <div className='flex flex-wrap gap-2 border border-border bg-muted/25 p-2'>
                                    {entry.images.map((image, imageIndex) => (
                                        <button
                                            key={image.id}
                                            type='button'
                                            aria-label={formatLabel(text.openImage, { name: image.caption ?? image.alt ?? text.untitledImage })}
                                            onClick={() =>
                                                setLightboxState({
                                                    isOpen: true,
                                                    images: entry.images ?? [],
                                                    initialIndex: imageIndex,
                                                })
                                            }
                                            className='overflow-hidden border border-border bg-background transition-opacity outline-none hover:opacity-85 focus-visible:border-ring'>
                                            <MediaImage
                                                src={image.url}
                                                alt={image.alt ?? image.caption ?? image.id}
                                                containerClassName='h-24 w-32'
                                                className='size-full object-cover'
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            <p className='text-xs leading-relaxed whitespace-pre-wrap text-foreground'>{entry.body}</p>
                        </article>
                    ))}
                </div>
            )}

            {(hasMore || isLoadingMore) && (
                <div ref={sentinelRef} className='flex h-10 items-center justify-center border-t border-border bg-muted/15'>
                    {isLoadingMore ? (
                        <Spinner label={text.loading} />
                    ) : (
                        <Button type='button' variant='ghost' size='xs' onClick={onLoadMore}>
                            {text.loadMore}
                        </Button>
                    )}
                </div>
            )}

            <ImageLightbox
                images={lightboxState.images}
                initialIndex={lightboxState.initialIndex}
                isOpen={lightboxState.isOpen}
                onOpenChange={(isOpen) => setLightboxState((prev) => ({ ...prev, isOpen }))}
            />

            <AlertDialog open={pendingDeleteId !== null} onOpenChange={(isOpen) => !isOpen && setPendingDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{text.deleteTitle}</AlertDialogTitle>
                        <AlertDialogDescription>{text.deleteDescription}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>{text.cancelDelete}</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmDelete}>{text.confirmDelete}</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    )
}
