import type { TraceSpan } from '@shared/ui/trace'

export type LayoutDirection = 'ltr' | 'rtl'
export type VerificationStrategy = 'strict' | 'warn'

export type WorkbenchAttachment = {
    id: string
    name: string
    sizeLabel: string
    mime: string
}

export type SessionLogEntry = {
    id: string
    author: string
    timestamp: string
    roleVariant: 'user' | 'assistant'
    body: string
}

export type WorkbenchInitialState = {
    spans: readonly TraceSpan[]
}
