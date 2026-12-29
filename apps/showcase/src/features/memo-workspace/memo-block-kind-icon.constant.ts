import { Heading, ListChecks, Minus, Quote, Type } from 'lucide-react'

export const MEMO_BLOCK_KIND_ICON = {
    text: Type,
    heading: Heading,
    check: ListChecks,
    quote: Quote,
    divider: Minus,
} as const
