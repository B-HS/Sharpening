import type { AdminMember } from '@entities/admin-console/admin-console.type'

const PERCENT = 100
const STORAGE_WARNING_PERCENT = 90

export const getStorageRate = ({ storageUsedGb, storageLimitGb }: Pick<AdminMember, 'storageUsedGb' | 'storageLimitGb'>) =>
    Math.floor((storageUsedGb * PERCENT) / storageLimitGb)

export const getStorageTone = (rate: number) => {
    if (rate >= PERCENT) {
        return 'destructive'
    }

    return rate >= STORAGE_WARNING_PERCENT ? 'warning' : null
}
