import type {
    ADMIN_ACCOUNT_STATUS_LABEL,
    ADMIN_ATTENTION_LEVEL_LABEL,
    ADMIN_ATTENTION_TARGET_LABEL,
    ADMIN_DOCUMENT_KINDS,
    ADMIN_MEMBER_ROLES,
    ADMIN_MEMBER_STATUSES,
    ADMIN_MESSAGE_FILTERS,
    ADMIN_OVERVIEW_PERIODS,
    ADMIN_SUSPEND_PERIODS,
    ADMIN_VIEW_STATES,
} from '@entities/admin-console/admin-console.constant'

export type AdminViewState = (typeof ADMIN_VIEW_STATES)[number]

export type AdminMemberRole = (typeof ADMIN_MEMBER_ROLES)[number]

export type AdminMemberStatus = (typeof ADMIN_MEMBER_STATUSES)[number]

export type AdminSuspendPeriod = (typeof ADMIN_SUSPEND_PERIODS)[number]

export type AdminMember = {
    id: string
    name: string
    initials: string
    email: string
    role: AdminMemberRole
    status: AdminMemberStatus
    joinedOn: string
    lastSeenAt: string | null
    monthlyRequests: number
    storageUsedGb: number
    storageLimitGb: number
}

export type AdminSession = {
    id: string
    deviceLabel: string
    browserLabel: string
    ip: string
    locationLabel: string
    lastActiveAt: string
    isCurrent: boolean
}

export type AdminLinkedAccount = {
    id: string
    providerLabel: string
    identifier: string
    statusChangedOn: string
    status: keyof typeof ADMIN_ACCOUNT_STATUS_LABEL
}

export type AdminRequest = {
    id: string
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    path: string
    statusCode: number
    durationMs: number
    occurredAt: string
}

export type AdminChange = {
    id: string
    occurredAt: string
    actor: string
    summary: string
}

export type AdminMemberSuspension = {
    reason: string
    period: AdminSuspendPeriod
    startedAt: string
}

export type AdminMemberDetail = AdminMember & {
    signupChannelLabel: string
    isEmailVerified: boolean
    isTwoFactorEnabled: boolean
    lastIp: string | null
    localeLabel: string
    timeZoneLabel: string
    memo: string
    updatedAt: string
    suspension: AdminMemberSuspension | null
    sessions: readonly AdminSession[]
    accounts: readonly AdminLinkedAccount[]
    requests: readonly AdminRequest[]
    changes: readonly AdminChange[]
}

export type AdminMessageFilter = (typeof ADMIN_MESSAGE_FILTERS)[number]

export type AdminMessageAttachment = {
    id: string
    name: string
    sizeLabel: string
    kindLabel: string
}

export type AdminMessage = {
    id: string
    senderName: string
    senderEmail: string
    recipientEmails: readonly string[]
    subject: string
    receivedAt: string
    receivedLabel: string
    isUnread: boolean
    isArchived: boolean
    paragraphs: readonly string[]
    attachments: readonly AdminMessageAttachment[]
}

export type AdminMessageListItem = Pick<
    AdminMessage,
    'id' | 'senderName' | 'subject' | 'receivedAt' | 'receivedLabel' | 'isUnread' | 'isArchived'
> & {
    attachmentCount: number
}

export type AdminMessageReply = {
    id: string
    body: string
    sentAt: string
}

export type AdminDocumentKind = (typeof ADMIN_DOCUMENT_KINDS)[number]

export type AdminDocument = {
    id: string
    title: string
    slug: string
    kind: AdminDocumentKind
    isPublished: boolean
    tags: readonly string[]
    body: string
    author: string
    createdAt: string
    updatedAt: string
    sizeBytes: number
    sizeLabel: string
    history: readonly AdminChange[]
}

export type AdminOverviewPeriod = (typeof ADMIN_OVERVIEW_PERIODS)[number]

export type AdminOverviewMetric = {
    id: 'members' | 'requests' | 'error-rate' | 'storage'
    label: string
    value: number
    valueLabel: string
    changeLabel: string
    trend: 'up' | 'down' | 'flat'
}

export type AdminAttentionTarget = keyof typeof ADMIN_ATTENTION_TARGET_LABEL

export type AdminAttentionItem = {
    id: string
    level: keyof typeof ADMIN_ATTENTION_LEVEL_LABEL
    title: string
    target: AdminAttentionTarget
    href: string
    elapsedLabel: string
}

export type AdminServiceUsage = {
    id: string
    service: string
    requests: number
    errorRatePercent: number
    p95Ms: number
}
