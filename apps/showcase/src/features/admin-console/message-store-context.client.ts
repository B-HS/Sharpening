'use client'

import { createContext, use, type RefObject } from 'react'
import type { AdminMessageFilter, AdminMessageListItem, AdminMessageReply, AdminViewState } from '@entities/admin-console/admin-console.type'

type MessageReplyDraft = {
    body: string
    isOpen: boolean
}

type MessageNeighborMove = {
    messageId: string
    rel: 'prev' | 'next'
}

export type MessageStoreValue = {
    messages: readonly AdminMessageListItem[]
    visibleMessages: readonly AdminMessageListItem[]
    pageMessages: readonly AdminMessageListItem[]
    page: number
    pageCount: number
    pageOffset: number
    selectedMessageId: string | null
    unreadCount: number
    filter: AdminMessageFilter
    viewState: AdminViewState
    detailViewState: AdminViewState
    neighborMoveRef: RefObject<MessageNeighborMove | null>
    repliesByMessageId: Readonly<Partial<Record<string, readonly AdminMessageReply[]>>>
    replyDraftByMessageId: Readonly<Partial<Record<string, MessageReplyDraft>>>
    setFilter: (filter: AdminMessageFilter) => void
    setPage: (page: number) => void
    setViewState: (viewState: AdminViewState) => void
    setDetailViewState: (viewState: AdminViewState) => void
    setUnread: (messageId: string, isUnread: boolean) => void
    setArchived: (messageId: string, isArchived: boolean) => void
    removeMessage: (messageId: string) => void
    updateReplyDraft: (messageId: string, patch: Partial<MessageReplyDraft>) => void
    addReply: (messageId: string, reply: AdminMessageReply) => void
}

export const MessageStoreContext = createContext<MessageStoreValue | null>(null)

export const useMessageStore = () => {
    const store = use(MessageStoreContext)

    if (store === null) {
        throw new Error('useMessageStore 는 MessageStoreProvider 안에서만 쓸 수 있습니다.')
    }

    return store
}
