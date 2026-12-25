'use client'

import { Menu } from 'lucide-react'
import type { FC } from 'react'
import { useAdminMenu } from '@features/admin-console/admin-menu-context.client'
import { Button } from '@shared/ui/button'

export const AdminMenuButton: FC = () => {
    const { openMenu } = useAdminMenu()

    return (
        <Button variant='ghost' size='bar-icon' aria-label='메뉴 열기' onClick={openMenu} className='border-e border-border md:hidden'>
            <Menu className='size-4' />
        </Button>
    )
}
