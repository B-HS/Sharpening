import { ADMIN_MEMBER_ROLE_LABEL } from '@entities/admin-console/admin-console.constant'
import type { AdminMemberRole } from '@entities/admin-console/admin-console.type'

const BYTES_PER_KB = 1024
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Seoul' })

export const formatAdminDateTime = (date: Date) => DATE_TIME_FORMAT.format(date)

export const toSizeLabel = (sizeBytes: number) => (sizeBytes < BYTES_PER_KB ? `${sizeBytes}B` : `${(sizeBytes / BYTES_PER_KB).toFixed(1)}KB`)

export const describeRoleChange = (from: AdminMemberRole, to: AdminMemberRole) =>
    `역할을 ${ADMIN_MEMBER_ROLE_LABEL[from]}에서 ${ADMIN_MEMBER_ROLE_LABEL[to]}로 변경`

export const describeStorageLimitChange = (fromGb: number, toGb: number) => `저장 용량 한도를 ${fromGb}GB에서 ${toGb}GB로 변경`
