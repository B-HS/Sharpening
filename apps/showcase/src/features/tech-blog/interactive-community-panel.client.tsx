'use client'

import { useState, type FC } from 'react'
import { Expand } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@shared/ui/button'
import { CommentThread, type CommentEntry } from '@shared/ui/comment-thread'
import { ImageLightbox, type LightboxImageItem } from '@shared/ui/image-lightbox'
import { LogFeed, type LogFeedEntry } from '@shared/ui/log-feed'

type InteractiveCommunityPanelProps = {
    initialComments: readonly CommentEntry[]
    initialLogs: readonly LogFeedEntry[]
    galleryImages: readonly LightboxImageItem[]
}

export const InteractiveCommunityPanel: FC<InteractiveCommunityPanelProps> = ({ initialComments, initialLogs, galleryImages }) => {
    const [comments, setComments] = useState<readonly CommentEntry[]>(initialComments)
    const [logs, setLogs] = useState<readonly LogFeedEntry[]>(initialLogs)
    const [isLightboxOpen, setIsLightboxOpen] = useState(false)

    const handleCreateComment = ({ body, isSecret }: { body: string; isSecret: boolean }) => {
        const created: CommentEntry = {
            id: `cmt-live-${comments.length + 1}`,
            userId: 'user-owner',
            userName: 'Hyunseok Byun',
            body,
            createdAtLabel: '방금 전',
            isSecret,
        }
        setComments((prev) => [created, ...prev])
        toast.success('새 댓글을 등록했습니다.')
    }

    const handleUpdateComment = ({ id, body, isSecret }: { id: string; body: string; isSecret: boolean }) => {
        setComments((prev) => prev.map((item) => (item.id === id ? { ...item, body, isSecret } : item)))
        toast.success('댓글을 수정했습니다.')
    }

    const handleDeleteComment = (id: string) => {
        setComments((prev) => prev.filter((item) => item.id !== id))
        toast.info('댓글을 삭제했습니다.')
    }

    const handleCreateLog = (body: string) => {
        const created: LogFeedEntry = {
            id: `log-live-${logs.length + 1}`,
            authorName: 'Hyunseok Byun',
            createdAtLabel: '2026. 12. 03 방금 전',
            body,
        }
        setLogs((prev) => [created, ...prev])
        toast.success('새 마이크로 로그를 기록했습니다.')
    }

    const handleDeleteLog = (id: string) => {
        setLogs((prev) => prev.filter((item) => item.id !== id))
        toast.info('로그를 삭제했습니다.')
    }

    return (
        <section aria-label='댓글 스레드 및 마이크로 로그 피드' className='grid grid-cols-1 gap-px bg-border xl:grid-cols-2'>
            <div className='bg-card'>
                <CommentThread
                    comments={comments}
                    currentUserId='user-owner'
                    isAuthenticated
                    onCreateComment={handleCreateComment}
                    onUpdateComment={handleUpdateComment}
                    onDeleteComment={handleDeleteComment}
                    className='border-0'
                />
            </div>

            <div className='flex flex-col bg-card'>
                <div className='flex h-10 items-stretch justify-between border-b border-border pe-0 ps-4'>
                    <div className='flex items-center gap-2'>
                        <span className='text-xs font-semibold text-foreground'>마이크로 로그 피드</span>
                        <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{logs.length}</span>
                    </div>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar-sm'
                        onClick={() => setIsLightboxOpen(true)}
                        className='border-s border-border text-muted-foreground hover:text-foreground'>
                        <Expand className='size-3' />
                        <span>아키텍처 갤러리</span>
                    </Button>
                </div>

                <LogFeed
                    entries={logs}
                    canWrite
                    canDelete
                    onCreateEntry={handleCreateLog}
                    onDeleteEntry={handleDeleteLog}
                    className='flex-1 border-0'
                />

                <ImageLightbox images={galleryImages} initialIndex={0} isOpen={isLightboxOpen} onOpenChange={setIsLightboxOpen} />
            </div>
        </section>
    )
}
