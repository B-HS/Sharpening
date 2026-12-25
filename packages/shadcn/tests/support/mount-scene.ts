import type { ReactNode } from 'react'

/**
 * Mounts a tree that a test drives step by step. Every step runs inside `act`; call `unmount` at the end.
 */
export const mountScene = async (node: ReactNode) => {
    const { act } = await import('react')
    const { createRoot } = await import('react-dom/client')
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    const render = (next: ReactNode) => act(async () => root.render(next))

    const unmount = async () => {
        await act(async () => root.unmount())
        container.remove()
    }

    await render(node)

    return { render, unmount }
}
