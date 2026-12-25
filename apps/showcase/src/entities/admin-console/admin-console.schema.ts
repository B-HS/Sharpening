import { z } from 'zod'
import { ADMIN_DOCUMENT_KINDS, ADMIN_MEMBER_ROLES, ADMIN_SUSPEND_PERIODS } from '@entities/admin-console/admin-console.constant'

export const ADMIN_STORAGE_LIMIT_MAX_GB = 500
export const ADMIN_MEMBER_MEMO_MAX_LENGTH = 200
export const ADMIN_DOCUMENT_TAG_MAX_COUNT = 8

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const adminMemberPermissionSchema = z.object({
    role: z.enum(ADMIN_MEMBER_ROLES),
    storageLimitGb: z
        .number({ error: '숫자로 입력하세요.' })
        .int('정수로 입력하세요.')
        .min(1, '1GB 이상이어야 합니다.')
        .max(ADMIN_STORAGE_LIMIT_MAX_GB, `${ADMIN_STORAGE_LIMIT_MAX_GB}GB 이하로 입력하세요.`),
    memo: z.string().max(ADMIN_MEMBER_MEMO_MAX_LENGTH, `${ADMIN_MEMBER_MEMO_MAX_LENGTH}자 이하로 입력하세요.`),
})

export type AdminMemberPermissionValues = z.infer<typeof adminMemberPermissionSchema>

export const adminMemberSuspendSchema = z.object({
    reason: z.string().trim().min(5, '사유를 5자 이상 입력하세요.').max(200, '200자 이하로 입력하세요.'),
    period: z.enum(ADMIN_SUSPEND_PERIODS),
})

export type AdminMemberSuspendValues = z.infer<typeof adminMemberSuspendSchema>

export const adminMessageReplySchema = z.object({
    body: z.string().trim().min(1, '답장 내용을 입력하세요.').max(1000, '1000자 이하로 입력하세요.'),
})

export type AdminMessageReplyValues = z.infer<typeof adminMessageReplySchema>

export const adminDocumentTagSchema = z.string().trim().min(1, '태그를 입력하세요.').max(20, '태그는 20자 이하로 입력하세요.')

export const adminDocumentSchema = z.object({
    title: z.string().trim().min(2, '제목은 2자 이상이어야 합니다.').max(80, '제목은 80자 이하로 입력하세요.'),
    slug: z.string().trim().max(60, '주소는 60자 이하로 입력하세요.').regex(SLUG_PATTERN, '소문자, 숫자, 하이픈만 쓸 수 있습니다.'),
    kind: z.enum(ADMIN_DOCUMENT_KINDS),
    isPublished: z.boolean(),
    body: z.string().max(20000, '본문은 20000자 이하로 입력하세요.'),
    tags: z.array(adminDocumentTagSchema).max(ADMIN_DOCUMENT_TAG_MAX_COUNT, `태그는 ${ADMIN_DOCUMENT_TAG_MAX_COUNT}개까지 넣을 수 있습니다.`),
})

export type AdminDocumentValues = z.infer<typeof adminDocumentSchema>
