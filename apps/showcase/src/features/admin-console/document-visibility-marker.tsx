import type { FC } from 'react'
import { Marker } from '@shared/ui/marker'

type DocumentVisibilityMarkerProps = {
    isPublished: boolean
    className?: string
}

export const DocumentVisibilityMarker: FC<DocumentVisibilityMarkerProps> = ({ isPublished, className }) => (
    <Marker tone={isPublished ? 'success' : 'neutral'} label={isPublished ? '공개' : '비공개'} className={className} />
)
