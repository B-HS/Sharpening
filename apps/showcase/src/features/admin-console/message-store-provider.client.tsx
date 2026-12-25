'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { useEffect, useRef, useState, type FC, type ReactNode } from 'react'
import type { AdminMessageFilter, AdminMessageListItem, AdminViewState } from '@entities/admin-console/admin-console.type'
import { MESSAGE_PAGE_SIZE } from '@features/admin-console/message-page-size.constant'
import { readMessageSession, saveMessageSession } from '@features/admin-console/message-session'
import { MessageStoreContext, type MessageStoreValue } from '@features/admin-console/message-store-context.client'

const EMPTY_REPLY_DRAFT = { body: '', isOpen: false } as const

const IS_VISIBLE_BY_FILTER: Record<AdminMessageFilter, (message: AdminMessageListItem) => boolean> = {
    all: (message) => !message.isArchived,
    unread: (message) => message.isUnread && !message.isArchived,
    archived: (message) => message.isArchived,
}

const isListed = (message: AdminMessageListItem, filter: AdminMessageFilter, heldUnreadIds: readonly string[]) =>
    IS_VISIBLE_BY_FILTER[filter](message) || (filter === 'unread' && !message.isArchived && heldUnreadIds.includes(message.id))

type MessageStoreProviderProps = {
    initialMessages: readonly AdminMessageListItem[]
    children: ReactNode
}

export const MessageStoreProvider: FC<MessageStoreProviderProps> = ({ initialMessages, children }) => {
    const selectedMessageId = useSelectedLayoutSegment()

    const neighborMoveRef: MessageStoreValue['neighborMoveRef'] = useRef(null)

    const [session] = useState(readMessageSession)
    const [messages, setMessages] = useState(session?.messages ?? initialMessages)
    const [heldUnreadIds, setHeldUnreadIds] = useState(session?.heldUnreadIds ?? [])
    const [filter, setFilter] = useState(() => {
        const selectedMessage = messages.find(({ id }) => id === selectedMessageId)
        const isReturning = session?.selectedMessageId === selectedMessageId

        if (session && (!selectedMessage || isReturning || isListed(selectedMessage, session.filter, heldUnreadIds))) {
            return session.filter
        }

        return selectedMessage?.isArchived ? 'archived' : 'all'
    })
    const [viewState, setViewState] = useState<AdminViewState>('ready')
    const [detailViewState, setDetailViewState] = useState<AdminViewState>('ready')
    const [page, setPage] = useState(session?.page ?? 1)
    const [openedMessageId, setOpenedMessageId] = useState<string | null>(null)
    const [repliesByMessageId, setRepliesByMessageId] = useState(session?.repliesByMessageId ?? {})
    const [replyDraftByMessageId, setReplyDraftByMessageId] = useState(session?.replyDraftByMessageId ?? {})

    const visibleMessages = messages.filter((message) => isListed(message, filter, heldUnreadIds))
    const pageCount = Math.max(1, Math.ceil(visibleMessages.length / MESSAGE_PAGE_SIZE))
    const currentPage = Math.min(page, pageCount)
    const pageOffset = (currentPage - 1) * MESSAGE_PAGE_SIZE

    const updateMessage = (messageId: string, patch: Partial<Pick<AdminMessageListItem, 'isUnread' | 'isArchived'>>) =>
        setMessages((prev) => prev.map((message) => (message.id === messageId ? { ...message, ...patch } : message)))

    const updateReplyDraft: MessageStoreValue['updateReplyDraft'] = (messageId, patch) =>
        setReplyDraftByMessageId((prev) => ({ ...prev, [messageId]: { ...(prev[messageId] ?? EMPTY_REPLY_DRAFT), ...patch } }))

    if (selectedMessageId !== openedMessageId) {
        const selectedIndex = visibleMessages.findIndex(({ id }) => id === selectedMessageId)

        setOpenedMessageId(selectedMessageId)
        setDetailViewState('ready')

        if (selectedMessageId !== null) {
            updateMessage(selectedMessageId, { isUnread: false })
            setHeldUnreadIds((prev) => (filter === 'unread' ? [...prev, selectedMessageId] : prev))
        }

        if (selectedIndex !== -1) {
            setPage(Math.floor(selectedIndex / MESSAGE_PAGE_SIZE) + 1)
        }
    }

    const store: MessageStoreValue = {
        messages,
        visibleMessages,
        pageMessages: visibleMessages.slice(pageOffset, pageOffset + MESSAGE_PAGE_SIZE),
        page: currentPage,
        pageCount,
        pageOffset,
        selectedMessageId,
        unreadCount: messages.filter(IS_VISIBLE_BY_FILTER.unread).length,
        filter,
        viewState,
        detailViewState,
        neighborMoveRef,
        repliesByMessageId,
        replyDraftByMessageId,
        setFilter: (nextFilter) => {
            setFilter(nextFilter)
            setHeldUnreadIds([])
            setPage(1)
        },
        setPage,
        setViewState,
        setDetailViewState,
        setUnread: (messageId, isUnread) => updateMessage(messageId, { isUnread }),
        setArchived: (messageId, isArchived) => updateMessage(messageId, { isArchived }),
        removeMessage: (messageId) => setMessages((prev) => prev.filter((message) => message.id !== messageId)),
        updateReplyDraft,
        addReply: (messageId, reply) => {
            setRepliesByMessageId((prev) => ({ ...prev, [messageId]: [...(prev[messageId] ?? []), reply] }))
            updateReplyDraft(messageId, EMPTY_REPLY_DRAFT)
        },
    }

    useEffect(() => {
        saveMessageSession({ messages, repliesByMessageId, replyDraftByMessageId, filter, heldUnreadIds, page, selectedMessageId })
    }, [messages, repliesByMessageId, replyDraftByMessageId, filter, heldUnreadIds, page, selectedMessageId])

    return <MessageStoreContext value={store}>{children}</MessageStoreContext>
}
