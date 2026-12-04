import { useRef, type ComponentProps } from 'react'
import type { Dialog as RadixDialog } from 'radix-ui'

type OpenerFocusHandlers = Pick<ComponentProps<typeof RadixDialog.Content>, 'onOpenAutoFocus' | 'onCloseAutoFocus'>

/**
 * Returns focus to whatever was focused when an overlay opened, the way a native modal dialog does.
 * Radix only knows its own trigger, so an overlay opened through state alone would otherwise drop focus on `body` when it closes.
 * The consumer handlers run first and can cancel the restore with `preventDefault`. When the opener is gone or cannot take focus,
 * the event is left alone and Radix falls back to its trigger.
 * @param handlers - `onOpenAutoFocus` and `onCloseAutoFocus` passed to the overlay content by its consumer
 */
export const useOpenerFocus = ({ onOpenAutoFocus, onCloseAutoFocus }: OpenerFocusHandlers) => {
    const openerRef = useRef<HTMLElement | null>(null)

    const handleOpenAutoFocus: OpenerFocusHandlers['onOpenAutoFocus'] = (event) => {
        const activeElement = document.activeElement

        openerRef.current = activeElement instanceof HTMLElement && activeElement !== document.body ? activeElement : null
        onOpenAutoFocus?.(event)
    }

    const handleCloseAutoFocus: OpenerFocusHandlers['onCloseAutoFocus'] = (event) => {
        const opener = openerRef.current

        openerRef.current = null
        onCloseAutoFocus?.(event)

        if (event.defaultPrevented || !opener?.isConnected) {
            return
        }

        opener.focus({ preventScroll: true })

        if (document.activeElement === opener) {
            event.preventDefault()
        }
    }

    return { onOpenAutoFocus: handleOpenAutoFocus, onCloseAutoFocus: handleCloseAutoFocus }
}
