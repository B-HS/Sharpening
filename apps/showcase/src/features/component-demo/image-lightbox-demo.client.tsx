'use client'

import { useState, type FC } from 'react'
import { Expand, ImageIcon } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { ImageLightbox, type LightboxImageItem } from '@shared/ui/image-lightbox'
import { MediaImage } from '@shared/ui/media-image'

const createDiagramSrc = (title: string) =>
    `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360' fill='none' stroke='GrayText' stroke-width='3'><path d='M0 128H640M213 128V360M427 128V360'/><text x='56' y='96' fill='GrayText' stroke='none' font-family='sans-serif' font-size='40'>${title}</text></svg>`,
    )}`

const RELEASE_IMAGES: readonly LightboxImageItem[] = [
    {
        id: 'dashboard',
        url: createDiagramSrc('배포 대시보드'),
        alt: '서비스별 최근 배포 상태를 보여 주는 대시보드 화면',
        caption: '배포 대시보드 · 서비스별 최근 배포 상태',
    },
    {
        id: 'settings',
        url: createDiagramSrc('워크스페이스 설정'),
        alt: '멤버 권한과 결제 정보를 관리하는 워크스페이스 설정 화면',
        caption: '워크스페이스 설정 · 멤버 권한과 결제 정보',
    },
    {
        id: 'editor',
        url: createDiagramSrc('문서 편집기'),
        alt: '분할 미리보기와 버전 기록이 있는 문서 편집기 화면',
        caption: '문서 편집기 · 분할 미리보기와 버전 기록',
    },
]

const SINGLE_IMAGES: readonly LightboxImageItem[] = [
    {
        id: 'architecture',
        url: createDiagramSrc('서비스 구성도'),
        alt: 'API 게이트웨이와 작업 큐로 이루어진 서비스 구성도',
        caption: '서비스 구성도',
    },
]

export const ImageLightboxDemo: FC = () => {
    const [isGalleryOpen, setIsGalleryOpen] = useState(false)
    const [galleryIndex, setGalleryIndex] = useState(0)
    const [isSingleOpen, setIsSingleOpen] = useState(false)

    const handleOpenGallery = (index: number) => {
        setGalleryIndex(index)
        setIsGalleryOpen(true)
    }

    return (
        <div className='flex max-w-3xl flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>썸네일에서 열기 · 여러 장(이전 · 다음 이동)</p>
                <div className='grid grid-cols-3 gap-2'>
                    {RELEASE_IMAGES.map((image, index) => (
                        <button
                            key={image.id}
                            type='button'
                            aria-label={`${image.caption ?? image.id} 크게 보기`}
                            onClick={() => handleOpenGallery(index)}
                            className='min-w-0 overflow-hidden border border-border bg-background transition-opacity outline-none hover:opacity-85 focus-visible:border-ring'>
                            <MediaImage
                                src={image.url}
                                alt={image.alt ?? image.id}
                                containerClassName='aspect-video'
                                className='size-full object-cover'
                            />
                        </button>
                    ))}
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>버튼으로 열기 · 한 장</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <Button variant='outline' onClick={() => handleOpenGallery(0)}>
                        <Expand />
                        갤러리 열기
                    </Button>
                    <Button variant='outline' onClick={() => setIsSingleOpen(true)}>
                        <ImageIcon />
                        구성도 보기
                    </Button>
                </div>
            </section>
            <ImageLightbox images={RELEASE_IMAGES} initialIndex={galleryIndex} isOpen={isGalleryOpen} onOpenChange={setIsGalleryOpen} />
            <ImageLightbox images={SINGLE_IMAGES} isOpen={isSingleOpen} onOpenChange={setIsSingleOpen} />
        </div>
    )
}
