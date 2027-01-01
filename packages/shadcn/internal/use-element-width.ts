import { type RefObject, useEffect, useState } from 'react'

/** The width of an element in pixels, or `0` until it has been measured. */
export const useElementWidth = (ref: RefObject<HTMLElement | null>) => {
    const [width, setWidth] = useState(0)

    useEffect(() => {
        const element = ref.current
        if (element === null) return
        const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry?.contentRect.width ?? 0)))
        observer.observe(element)
        return () => observer.disconnect()
    }, [ref])

    return width
}
