'use client'

import { useEffect, useRef, useState, type FC, type ReactNode } from 'react'
import { Check, Lock, MessageSquare, Pencil, Trash2, X } from 'lucide-react'
import { COARSE_POINTER_ICON_XS_ROW_GAP } from '../internal/touch-target'
import { cn } from '../lib/cn'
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
import { Badge } from './badge'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { Empty } from './empty'
import { Textarea } from './textarea'

export type CommentEntry = {
    id: string
    userId: string
    userName: string
    userImage?: string
    body: string
    createdAtLabel: string
    isSecret?: boolean
}

export type CommentThreadProps = {
    comments: readonly CommentEntry[]
    currentUserId?: string
    isAuthenticated?: boolean
    isLazy?: boolean
    isSubmitting?: boolean
    signInSlot?: ReactNode
    onCreateComment?: (payload: { body: string; isSecret: boolean }) => void
    onUpdateComment?: (payload: { id: string; body: string; isSecret: boolean }) => void
    onDeleteComment?: (id: string) => void
    onRequestSignIn?: () => void
    className?: string
}

const getInitials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .map((word) => word.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2)

export const CommentThread: FC<CommentThreadProps> = ({
    comments,
    currentUserId,
    isAuthenticated = true,
    isLazy = false,
    isSubmitting = false,
    signInSlot,
    onCreateComment,
    onUpdateComment,
    onDeleteComment,
    onRequestSignIn,
    className,
}) => {
    const sectionRef = useRef<HTMLElement>(null)
    const [isActivated, setIsActivated] = useState(!isLazy)
    const [draftBody, setDraftBody] = useState('')
    const [isDraftSecret, setIsDraftSecret] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editBody, setEditBody] = useState('')
    const [isEditSecret, setIsEditSecret] = useState(false)
    const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

    const handleSubmitCreate = () => {
        const trimmed = draftBody.trim()
        if (!trimmed || !onCreateComment) {
            return
        }

        onCreateComment({ body: trimmed, isSecret: isDraftSecret })
        setDraftBody('')
        setIsDraftSecret(false)
    }

    const handleStartEdit = (comment: CommentEntry) => {
        setEditingId(comment.id)
        setEditBody(comment.body)
        setIsEditSecret(Boolean(comment.isSecret))
    }

    const handleConfirmEdit = () => {
        if (!editingId || !editBody.trim() || !onUpdateComment) {
            return
        }

        onUpdateComment({ id: editingId, body: editBody.trim(), isSecret: isEditSecret })
        setEditingId(null)
    }

    const handleConfirmDelete = () => {
        if (pendingDeleteId && onDeleteComment) {
            onDeleteComment(pendingDeleteId)
        }
        setPendingDeleteId(null)
    }

    useEffect(() => {
        if (!isLazy || isActivated || !sectionRef.current || typeof IntersectionObserver === 'undefined') {
            return
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    setIsActivated(true)
                    observer.disconnect()
                }
            },
            { threshold: 0.1 },
        )

        observer.observe(sectionRef.current)
        return () => observer.disconnect()
    }, [isLazy, isActivated])

    return (
        <section ref={sectionRef} data-slot='comment-thread' className={cn('flex flex-col border border-border bg-card p-0', className)}>
            <div className='flex h-10 items-center justify-between border-b border-border px-4'>
                <div className='inline-flex items-center gap-2 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                    <MessageSquare />
                    <span>댓글</span>
                </div>
                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{comments.length}</span>
            </div>

            {isAuthenticated ? (
                <div className='flex flex-col gap-2 border-b border-border bg-muted/15 p-4'>
                    <Textarea
                        placeholder='댓글을 입력하세요...'
                        value={draftBody}
                        onChange={(event) => setDraftBody(event.target.value)}
                        disabled={isSubmitting}
                        rows={3}
                        className='min-h-20 resize-none bg-card'
                    />
                    <div className='flex items-center justify-between gap-2'>
                        <label className='inline-flex cursor-pointer items-center gap-2 text-xs leading-none text-muted-foreground'>
                            <Checkbox
                                checked={isDraftSecret}
                                onCheckedChange={(checked) => setIsDraftSecret(checked === true)}
                                disabled={isSubmitting}
                            />
                            <span>비밀글</span>
                        </label>
                        <Button type='button' size='sm' onClick={handleSubmitCreate} disabled={isSubmitting || !draftBody.trim()}>
                            {isSubmitting ? '작성 중...' : '댓글 작성'}
                        </Button>
                    </div>
                </div>
            ) : (
                <div className='flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/15 px-4 py-3'>
                    <span className='text-xs text-muted-foreground'>댓글을 작성하려면 로그인이 필요합니다.</span>
                    {signInSlot ?? (
                        <Button type='button' size='sm' variant='outline' onClick={onRequestSignIn}>
                            로그인
                        </Button>
                    )}
                </div>
            )}

            {!isActivated && <div className='p-6 text-center text-xs text-muted-foreground'>댓글 영역을 불러오는 중입니다...</div>}

            {isActivated && comments.length === 0 && (
                <Empty title='작성된 댓글이 없습니다' description='첫 번째 의견을 남겨 토론을 시작하세요.' className='min-h-32' />
            )}

            {isActivated && comments.length > 0 && (
                <ul className='flex flex-col'>
                    {comments.map((comment) => {
                        const isOwner = Boolean(currentUserId && currentUserId === comment.userId)
                        const isEditing = editingId === comment.id
                        const isMasked = Boolean(comment.isSecret && !isOwner)

                        return (
                            <li key={comment.id} className='flex gap-3 border-b border-border p-4 last:border-b-0'>
                                <Avatar className='size-8 shrink-0'>
                                    {comment.userImage && <AvatarImage src={comment.userImage} alt={comment.userName} />}
                                    <AvatarFallback>{getInitials(comment.userName)}</AvatarFallback>
                                </Avatar>

                                <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
                                    <div className='flex items-center justify-between gap-2'>
                                        <div className='flex min-w-0 items-center gap-2'>
                                            <span className='truncate text-xs font-semibold text-foreground'>{comment.userName}</span>
                                            <span className='font-mono text-3xs text-muted-foreground tabular-nums'>{comment.createdAtLabel}</span>
                                            {comment.isSecret && (
                                                <Badge variant='outline' className='gap-1'>
                                                    <Lock className='size-2.5' />
                                                    <span>비밀글</span>
                                                </Badge>
                                            )}
                                        </div>

                                        {isOwner && !isEditing && (
                                            <div className={`flex items-center gap-1 ${COARSE_POINTER_ICON_XS_ROW_GAP}`}>
                                                <Button
                                                    type='button'
                                                    variant='ghost'
                                                    size='icon-xs'
                                                    aria-label='댓글 수정'
                                                    onClick={() => handleStartEdit(comment)}>
                                                    <Pencil className='size-3' />
                                                </Button>
                                                <Button
                                                    type='button'
                                                    variant='ghost'
                                                    size='icon-xs'
                                                    aria-label='댓글 삭제'
                                                    onClick={() => setPendingDeleteId(comment.id)}>
                                                    <Trash2 className='size-3' />
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    {isEditing ? (
                                        <div className='flex flex-col gap-2'>
                                            <Textarea
                                                value={editBody}
                                                onChange={(event) => setEditBody(event.target.value)}
                                                rows={3}
                                                className='min-h-18 resize-none bg-background'
                                            />
                                            <div className='flex items-center justify-between gap-2'>
                                                <label className='inline-flex cursor-pointer items-center gap-2 text-xs leading-none text-muted-foreground'>
                                                    <Checkbox
                                                        checked={isEditSecret}
                                                        onCheckedChange={(checked) => setIsEditSecret(checked === true)}
                                                    />
                                                    <span>비밀글</span>
                                                </label>
                                                <div className='flex items-center gap-1.5'>
                                                    <Button type='button' variant='ghost' size='xs' onClick={() => setEditingId(null)}>
                                                        <X className='size-3' />
                                                        <span>취소</span>
                                                    </Button>
                                                    <Button type='button' size='xs' onClick={handleConfirmEdit} disabled={!editBody.trim()}>
                                                        <Check className='size-3' />
                                                        <span>수정</span>
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <p
                                            className={cn(
                                                'text-xs leading-relaxed break-words whitespace-pre-wrap',
                                                isMasked ? 'text-muted-foreground italic' : 'text-foreground',
                                            )}>
                                            {isMasked ? '비밀글입니다.' : comment.body}
                                        </p>
                                    )}
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}

            <AlertDialog open={pendingDeleteId !== null} onOpenChange={(isOpen) => !isOpen && setPendingDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>댓글 삭제</AlertDialogTitle>
                        <AlertDialogDescription>선택한 댓글을 삭제하면 복구할 수 없습니다. 계속하시겠습니까?</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>취소</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmDelete}>삭제</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    )
}
