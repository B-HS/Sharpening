'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, type FC } from 'react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@shared/ui/alert-dialog'

const getFocusTarget = (link: HTMLAnchorElement) => {
    const menuTriggerId = link.closest('[role=menu]')?.getAttribute('aria-labelledby')

    if (menuTriggerId) {
        return document.getElementById(menuTriggerId)
    }

    return link.closest('[role=dialog]') ? document.querySelector<HTMLElement>('[data-slot=sub-bar] button') : link
}

type LeaveLink = Pick<HTMLAnchorElement, 'href' | 'rel'>

type AdminLeaveGuardProps = {
    hasUnsavedChanges: boolean
    isSaving?: boolean
    onDiscard: (link: LeaveLink) => void
}

export const AdminLeaveGuard: FC<AdminLeaveGuardProps> = ({ hasUnsavedChanges, isSaving = false, onDiscard }) => {
    const [nextLink, setNextLink] = useState<LeaveLink | null>(null)

    const router = useRouter()

    const handleLeave = () => {
        if (nextLink !== null) {
            onDiscard(nextLink)
            router.push(nextLink.href)
        }
    }

    useEffect(() => {
        if (!hasUnsavedChanges) {
            return
        }

        const handleBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()

        const handleLinkClick = (event: MouseEvent) => {
            const link = event.target instanceof Element ? event.target.closest('a') : null
            const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

            if (
                !link ||
                hasModifier ||
                link.target === '_blank' ||
                link.origin !== window.location.origin ||
                link.pathname === window.location.pathname
            ) {
                return
            }

            event.preventDefault()

            if (link.closest('[role=menu]')) {
                link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
            }

            requestAnimationFrame(() => {
                getFocusTarget(link)?.focus({ preventScroll: true })
                setNextLink({ href: link.href, rel: link.rel })
            })
        }

        window.addEventListener('beforeunload', handleBeforeUnload)
        document.addEventListener('click', handleLinkClick, { capture: true })

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload)
            document.removeEventListener('click', handleLinkClick, { capture: true })
        }
    }, [hasUnsavedChanges])

    useEffect(() => {
        if (nextLink !== null && !hasUnsavedChanges) {
            router.push(nextLink.href)
        }
    }, [nextLink, hasUnsavedChanges, router])

    return (
        <AlertDialog open={nextLink !== null && hasUnsavedChanges && !isSaving} onOpenChange={() => setNextLink(null)}>
            <AlertDialogContent>
                <AlertDialogHeader className='border-b-0'>
                    <AlertDialogTitle>저장하지 않고 나갈까요?</AlertDialogTitle>
                    <AlertDialogDescription>저장하지 않은 변경은 사라집니다.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>계속 편집</AlertDialogCancel>
                    <AlertDialogAction onClick={handleLeave}>저장하지 않고 나가기</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
