'use client'

import { createContext, use } from 'react'

type AdminMenuValue = {
    openMenu: () => void
}

export const AdminMenuContext = createContext<AdminMenuValue | null>(null)

export const useAdminMenu = () => {
    const menu = use(AdminMenuContext)

    if (menu === null) {
        throw new Error('useAdminMenu 는 AdminShell 안에서만 쓸 수 있습니다.')
    }

    return menu
}
