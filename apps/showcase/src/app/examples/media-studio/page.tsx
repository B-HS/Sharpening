import type { Metadata } from 'next'
import { MediaStudio } from '@widgets/media-studio/media-studio'

export const metadata: Metadata = {
    title: '04 미디어 스튜디오',
}

const MediaStudioPage = () => <MediaStudio />

export default MediaStudioPage
