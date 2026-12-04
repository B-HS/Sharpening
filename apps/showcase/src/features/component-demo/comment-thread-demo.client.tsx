'use client'

import { useRef, useState, type FC } from 'react'
import { toast } from 'sonner'
import { CommentThread, type CommentEntry } from '@shared/ui/comment-thread'

const CURRENT_USER = { id: 'user-doyun', name: '김도윤' } as const

const SUBMIT_DELAY_MS = 600

const INITIAL_COMMENTS: readonly CommentEntry[] = [
    {
        id: 'comment-3',
        userId: 'user-seoyeon',
        userName: '박서연',
        body: '스테이징 배포 후 결제 위젯 로딩이 0.4초 빨라졌습니다. 운영 반영 일정만 공유해 주세요.',
        createdAtLabel: '10분 전',
    },
    {
        id: 'comment-2',
        userId: 'user-doyun',
        userName: '김도윤',
        body: '내일 오전 10시 점검 창에 운영 배포를 진행하겠습니다.',
        createdAtLabel: '1시간 전',
    },
    {
        id: 'comment-1',
        userId: 'user-minjun',
        userName: '이민준',
        body: '고객사 계약 조건이 포함된 일정이라 비밀글로 남깁니다.',
        createdAtLabel: '어제',
        isSecret: true,
    },
]

export const CommentThreadDemo: FC = () => {
    const nextIdRef = useRef(INITIAL_COMMENTS.length + 1)
    const [comments, setComments] = useState(INITIAL_COMMENTS)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleCreateComment = ({ body, isSecret }: { body: string; isSecret: boolean }) => {
        const created: CommentEntry = {
            id: `comment-${nextIdRef.current}`,
            userId: CURRENT_USER.id,
            userName: CURRENT_USER.name,
            body,
            createdAtLabel: '방금 전',
            isSecret,
        }
        nextIdRef.current += 1
        setIsSubmitting(true)
        setTimeout(() => {
            setComments((prev) => [created, ...prev])
            setIsSubmitting(false)
            toast.success('댓글을 등록했습니다.')
        }, SUBMIT_DELAY_MS)
    }

    const handleUpdateComment = ({ id, body, isSecret }: { id: string; body: string; isSecret: boolean }) => {
        setComments((prev) => prev.map((comment) => (comment.id === id ? { ...comment, body, isSecret } : comment)))
        toast.success('댓글을 수정했습니다.')
    }

    const handleDeleteComment = (id: string) => {
        setComments((prev) => prev.filter((comment) => comment.id !== id))
        toast.info('댓글을 삭제했습니다.')
    }

    return (
        <div className='grid gap-4 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>로그인 · 작성 · 내 댓글 수정 · 삭제 · 비밀글</p>
                <CommentThread
                    comments={comments}
                    currentUserId={CURRENT_USER.id}
                    isLazy
                    isSubmitting={isSubmitting}
                    onCreateComment={handleCreateComment}
                    onUpdateComment={handleUpdateComment}
                    onDeleteComment={handleDeleteComment}
                />
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>비로그인 · 빈 상태</p>
                <CommentThread
                    comments={[]}
                    isAuthenticated={false}
                    onRequestSignIn={() => toast.info('로그인 화면으로 이동합니다.')}
                    className='flex-1'
                />
            </section>
        </div>
    )
}
