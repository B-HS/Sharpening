'use client'

import { MoreHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { ADMIN_VIEW_STATE_LABEL } from '@entities/admin-console/admin-console.constant'
import type { AdminViewState } from '@entities/admin-console/admin-console.type'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu'

const VIEW_STATE_MENU_LABEL = '상태 점검'

type AdminViewStateMenuProps<State extends AdminViewState> = {
    states: readonly State[]
    value: State
    onValueChange: (next: State) => void
    triggerLabel?: string
    hasTriggerText?: boolean
    leadingItems?: ReactNode
    trailingItems?: ReactNode
}

export const AdminViewStateMenu = <State extends AdminViewState>({
    states,
    value,
    onValueChange,
    triggerLabel = VIEW_STATE_MENU_LABEL,
    hasTriggerText = false,
    leadingItems,
    trailingItems,
}: AdminViewStateMenuProps<State>) => {
    const handleValueChange = (next: string) => {
        const nextState = states.find((state) => state === next)

        if (nextState) {
            onValueChange(nextState)
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type='button'
                    variant='ghost'
                    size={hasTriggerText ? 'bar' : 'bar-icon'}
                    aria-label={triggerLabel}
                    className={cn(
                        'border-s border-border bg-clip-padding',
                        hasTriggerText && 'max-md:w-10 max-md:px-0',
                        value !== 'ready' && 'bg-muted',
                    )}>
                    <MoreHorizontal className={hasTriggerText ? undefined : 'size-4'} />
                    {hasTriggerText && <span className='max-md:hidden'>{triggerLabel}</span>}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
                {leadingItems && (
                    <>
                        {leadingItems}
                        <DropdownMenuSeparator />
                    </>
                )}
                <DropdownMenuLabel>{VIEW_STATE_MENU_LABEL}</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={value} onValueChange={handleValueChange}>
                    {states.map((state) => (
                        <DropdownMenuRadioItem key={state} value={state}>
                            {ADMIN_VIEW_STATE_LABEL[state]}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
                {trailingItems && (
                    <>
                        <DropdownMenuSeparator />
                        {trailingItems}
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
