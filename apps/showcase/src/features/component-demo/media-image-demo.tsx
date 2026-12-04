import type { FC } from 'react'
import { MediaImage } from '@shared/ui/media-image'

const PIPELINE_DIAGRAM_SRC = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360' fill='none' stroke='GrayText' stroke-width='2' font-family='monospace'><path d='M0 96H640'/><rect x='56' y='160' width='136' height='72'/><rect x='252' y='160' width='136' height='72'/><rect x='448' y='160' width='136' height='72'/><path d='M192 196H252M388 196H448'/><g fill='GrayText' stroke='none'><text x='56' y='68' font-size='22'>배포 파이프라인</text><g font-size='16' text-anchor='middle'><text x='124' y='202'>빌드</text><text x='320' y='202'>테스트</text><text x='516' y='202'>배포</text></g></g></svg>`,
)}`

const UNREADABLE_IMAGE_SRC = 'data:,'

export const MediaImageDemo: FC = () => (
    <div className='grid max-w-3xl gap-4 sm:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>로드 완료</p>
            <MediaImage
                src={PIPELINE_DIAGRAM_SRC}
                alt='빌드, 테스트, 배포 3단계 파이프라인 다이어그램'
                containerClassName='aspect-video border border-border'
                className='size-full object-cover'
            />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>subSrc · 보조 주소로 대체</p>
            <MediaImage
                src={UNREADABLE_IMAGE_SRC}
                subSrc={PIPELINE_DIAGRAM_SRC}
                alt='빌드, 테스트, 배포 3단계 파이프라인 다이어그램'
                containerClassName='aspect-video border border-border'
                className='size-full object-cover'
            />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>실패 · alt 표시</p>
            <MediaImage
                src={UNREADABLE_IMAGE_SRC}
                alt='2041번 배포 파이프라인 캡처'
                containerClassName='aspect-video border border-border'
                className='size-full object-cover'
            />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>실패 · fallbackLabel 표시</p>
            <MediaImage
                src={UNREADABLE_IMAGE_SRC}
                alt=''
                fallbackLabel='첨부 이미지가 삭제되었습니다'
                containerClassName='aspect-video border border-border'
                className='size-full object-cover'
            />
        </section>
    </div>
)
