'use client'

import type { ChangeEvent, FC } from 'react'
import { flushSync } from 'react-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ADMIN_FOOT_BAR_CLASS, ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { adminMessageReplySchema, type AdminMessageReplyValues } from '@entities/admin-console/admin-console.schema'
import { formatAdminDateTime } from '@entities/admin-console/admin-format'
import { MESSAGE_REPLY_ELEMENT_ID } from '@features/admin-console/message-reply-element-id.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { Button } from '@shared/ui/button'
import { Field, FieldError, FieldLabel } from '@shared/ui/field'
import { Textarea } from '@shared/ui/textarea'

const REPLY_HEADING_ID = 'message-reply-heading'
const REPLY_ERROR_ID = 'message-reply-error'

type MessageReplyFormProps = {
    messageId: string
    recipientEmail: string
}

export const MessageReplyForm: FC<MessageReplyFormProps> = ({ messageId, recipientEmail }) => {
    const { repliesByMessageId, replyDraftByMessageId, addReply, updateReplyDraft } = useMessageStore()
    const draftBody = replyDraftByMessageId[messageId]?.body ?? ''

    const form = useForm<AdminMessageReplyValues>({
        resolver: zodResolver(adminMessageReplySchema),
        defaultValues: { body: draftBody },
    })
    const bodyError = form.formState.errors.body

    const handleSend = ({ body }: AdminMessageReplyValues) => {
        const replyId = `${messageId}-reply-${(repliesByMessageId[messageId]?.length ?? 0) + 1}`

        flushSync(() => addReply(messageId, { id: replyId, body, sentAt: formatAdminDateTime(new Date()) }))
        document.getElementById(replyId)?.focus({ preventScroll: true })
        document.getElementById(replyId)?.scrollIntoView({ block: 'nearest' })
    }

    const handleClose = () => {
        flushSync(() => updateReplyDraft(messageId, { isOpen: false }))
        document.getElementById(MESSAGE_REPLY_ELEMENT_ID.trigger)?.focus({ preventScroll: true })
    }

    return (
        <form
            id={MESSAGE_REPLY_ELEMENT_ID.form}
            aria-labelledby={REPLY_HEADING_ID}
            noValidate
            onSubmit={form.handleSubmit(handleSend)}
            className='border-b border-border bg-card'>
            <div className={ADMIN_HEAD_BAR_CLASS}>
                <h2 id={REPLY_HEADING_ID} className='flex shrink-0 items-center px-3 text-xs font-semibold'>
                    답장 쓰기
                </h2>
                <p className='flex min-w-0 items-center px-3 text-2xs text-muted-foreground'>
                    <span className='truncate leading-normal'>받는 사람 {recipientEmail}</span>
                </p>
            </div>
            <Field className='gap-2 px-3 pt-3 pb-2.75'>
                <FieldLabel htmlFor={MESSAGE_REPLY_ELEMENT_ID.body} className='sr-only'>
                    답장 내용
                </FieldLabel>
                <Textarea
                    id={MESSAGE_REPLY_ELEMENT_ID.body}
                    aria-invalid={Boolean(bodyError)}
                    aria-describedby={bodyError ? REPLY_ERROR_ID : undefined}
                    className='block h-40 text-sm leading-6'
                    {...form.register('body', {
                        onChange: (event: ChangeEvent<HTMLTextAreaElement>) => updateReplyDraft(messageId, { body: event.target.value }),
                    })}
                />
                <FieldError id={REPLY_ERROR_ID} errors={[bodyError]} className='leading-4 tabular-nums' />
            </Field>
            <div className={ADMIN_FOOT_BAR_CLASS}>
                <p className='flex items-center px-3 text-2xs text-muted-foreground'>
                    <span>
                        <span className='font-mono tabular-nums'>{draftBody.length}</span>자
                    </span>
                </p>
                <div className='flex items-stretch'>
                    <Button type='button' variant='ghost' size='bar' onClick={handleClose} className='border-s border-border'>
                        닫기
                    </Button>
                    <div className='flex border-s border-border'>
                        <Button type='submit' variant='signal' size='bar'>
                            보내기
                        </Button>
                    </div>
                </div>
            </div>
        </form>
    )
}
