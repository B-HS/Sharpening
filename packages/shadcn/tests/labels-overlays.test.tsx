import { describe, expect, test } from 'bun:test'
import type { ReactNode } from 'react'
import type { SharpeningLabels } from '../lib/labels'
import { ENGLISH_LABELS } from './support/english-labels'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'
import { withEnglishLabels } from './support/with-english-labels'

const CLOSE_LABEL = 'Close preview'
const IMAGES = [
    { id: 'first', url: '/first.png', alt: 'First' },
    { id: 'second', url: '/second.png', alt: 'Second' },
]

const createDialogScene = async (labels?: Partial<SharpeningLabels['dialog']>) => {
    const { Dialog, DialogContent, DialogDescription, DialogTitle } = await import('../components/dialog')

    return (
        <Dialog open>
            <DialogContent labels={labels}>
                <DialogTitle>Title</DialogTitle>
                <DialogDescription>Description</DialogDescription>
            </DialogContent>
        </Dialog>
    )
}

const createSheetScene = async (labels?: Partial<SharpeningLabels['sheet']>) => {
    const { Sheet, SheetContent, SheetDescription, SheetTitle } = await import('../components/sheet')

    return (
        <Sheet open>
            <SheetContent labels={labels}>
                <SheetTitle>Title</SheetTitle>
                <SheetDescription>Description</SheetDescription>
            </SheetContent>
        </Sheet>
    )
}

const createDrawerScene = async (labels?: Partial<SharpeningLabels['drawer']>) => {
    const { Drawer, DrawerContent, DrawerDescription, DrawerTitle } = await import('../components/drawer')

    return (
        <Drawer open>
            <DrawerContent labels={labels}>
                <DrawerTitle>Title</DrawerTitle>
                <DrawerDescription>Description</DrawerDescription>
            </DrawerContent>
        </Drawer>
    )
}

const createLightboxScene = async (labels?: Partial<SharpeningLabels['imageLightbox']>) => {
    const { ImageLightbox } = await import('../components/image-lightbox')

    return <ImageLightbox isOpen images={IMAGES} onOpenChange={() => undefined} labels={labels} />
}

const createSidebarScene = async (isCollapsed: boolean, labels?: Partial<SharpeningLabels['sidebar']>) => {
    const { Sidebar } = await import('../components/sidebar')

    return (
        <Sidebar isCollapsed={isCollapsed} isMobileOpen onToggle={() => undefined} onMobileOpenChange={() => undefined} labels={labels}>
            <a href='/'>Home</a>
        </Sidebar>
    )
}

const createFailingImageScene = async (fallbackLabel?: string) => {
    const { MediaImage } = await import('../components/media-image')

    return (
        <MediaImage
            src='/missing.png'
            alt=''
            fallbackLabel={fallbackLabel}
            onClick={(event) => event.currentTarget.dispatchEvent(new Event('error'))}
        />
    )
}

const readToasterLabels = async (node: ReactNode) => {
    const { act } = await import('react')
    const { createRoot } = await import('react-dom/client')
    const { toast } = await import('sonner')
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    await act(async () => root.render(node))
    await act(async () => {
        toast('Saved', { duration: Infinity })
        await new Promise((resolve) => setTimeout(resolve))
    })

    const result = {
        region: container.querySelector('section')?.getAttribute('aria-label'),
        close: container.querySelector('[data-close-button]')?.getAttribute('aria-label'),
        isStyled: container.querySelector('[data-sonner-toast]')?.getAttribute('data-styled'),
        hasLeakedLabels: container.querySelector('[labels]') !== null,
    }
    await act(async () => root.unmount())
    container.remove()

    return result
}

useDomEnvironment()

describe('Dialog · Sheet · Drawer 의 닫기 버튼 이름', () => {
    const cases = [
        { name: 'DialogContent', createScene: createDialogScene, english: ENGLISH_LABELS.dialog.close },
        { name: 'SheetContent', createScene: createSheetScene, english: ENGLISH_LABELS.sheet.close },
        { name: 'DrawerContent', createScene: createDrawerScene, english: ENGLISH_LABELS.drawer.close },
    ]

    test.each(cases)('$name 은 넘기지 않으면 닫기다', async ({ createScene }) => {
        const { labels } = await readRenderedLabels(await createScene())

        expect(findHangulLabels(labels)).toEqual(['닫기'])
    })

    test.each(cases)('$name 은 LocaleProvider 의 문구를 따른다', async ({ createScene, english }) => {
        const { labels, hasLeakedLabels } = await readRenderedLabels(withEnglishLabels(await createScene()))

        expect(labels).toContain(english)
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test.each(cases)('$name 은 labels 가 LocaleProvider 보다 강하다', async ({ createScene, english }) => {
        const { labels, hasLeakedLabels } = await readRenderedLabels(withEnglishLabels(await createScene({ close: CLOSE_LABEL })))

        expect(labels).toContain(CLOSE_LABEL)
        expect(labels).not.toContain(english)
        expect(hasLeakedLabels).toBe(false)
    })
})

describe('ImageLightbox 문구', () => {
    test('넘기지 않으면 한국어 기본 문구다', async () => {
        const { labels } = await readRenderedLabels(await createLightboxScene())

        expect(findHangulLabels(labels)).toEqual(['라이트박스 닫기', '이전 이미지', '다음 이미지', '이미지 상세 보기'])
    })

    test('LocaleProvider 의 문구를 따른다', async () => {
        const { title, close, previousImage, nextImage } = ENGLISH_LABELS.imageLightbox
        const { labels, hasLeakedLabels } = await readRenderedLabels(withEnglishLabels(await createLightboxScene()))

        expect(labels).toEqual(expect.arrayContaining([title, close, previousImage, nextImage]))
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('labels 로 넘긴 문구만 바뀐다', async () => {
        const { labels } = await readRenderedLabels(await createLightboxScene({ close: CLOSE_LABEL }))

        expect(labels).toContain(CLOSE_LABEL)
        expect(findHangulLabels(labels)).toEqual(['이전 이미지', '다음 이미지', '이미지 상세 보기'])
    })
})

describe('MediaImage 실패 문구', () => {
    test('넘기지 않으면 한국어 기본 문구다', async () => {
        const { labels } = await readRenderedLabels(await createFailingImageScene(), ['img'])

        expect(labels).toEqual(['이미지를 불러올 수 없습니다', '이미지를 불러올 수 없습니다'])
    })

    test('LocaleProvider 의 문구를 따른다', async () => {
        const { labels } = await readRenderedLabels(withEnglishLabels(await createFailingImageScene()), ['img'])

        expect(labels).toEqual([ENGLISH_LABELS.mediaImage.fallbackLabel, ENGLISH_LABELS.mediaImage.fallbackLabel])
    })

    test('fallbackLabel 이 LocaleProvider 보다 강하다', async () => {
        const { labels } = await readRenderedLabels(withEnglishLabels(await createFailingImageScene('No cover')), ['img'])

        expect(labels).toEqual(['No cover', 'No cover'])
    })
})

describe('Sidebar 문구', () => {
    test('넘기지 않으면 한국어 기본 문구다', async () => {
        const expanded = await readRenderedLabels(await createSidebarScene(false))
        const collapsed = await readRenderedLabels(await createSidebarScene(true))

        expect(findHangulLabels(expanded.labels)).toEqual(['사이드바 접기', '주 메뉴', '닫기', '모바일 주 메뉴', '메뉴', '모바일 내비게이션 메뉴'])
        expect(findHangulLabels(collapsed.labels)).toEqual(['사이드바 펼치기', '주 메뉴', '닫기', '모바일 주 메뉴', '메뉴', '모바일 내비게이션 메뉴'])
    })

    test('LocaleProvider 의 문구를 따른다', async () => {
        const { expand, collapse, ...shared } = ENGLISH_LABELS.sidebar
        const expanded = await readRenderedLabels(withEnglishLabels(await createSidebarScene(false)))
        const collapsed = await readRenderedLabels(withEnglishLabels(await createSidebarScene(true)))

        expect(expanded.labels).toEqual(expect.arrayContaining([collapse, ...Object.values(shared)]))
        expect(collapsed.labels).toEqual(expect.arrayContaining([expand, ...Object.values(shared)]))
        expect(findHangulLabels([...expanded.labels, ...collapsed.labels])).toEqual([])
        expect(expanded.hasLeakedLabels).toBe(false)
    })

    test('labels 로 넘긴 문구만 바뀐다', async () => {
        const { labels, hasLeakedLabels } = await readRenderedLabels(await createSidebarScene(false, { collapse: 'Hide', mobileClose: CLOSE_LABEL }))

        expect(labels).toEqual(expect.arrayContaining(['Hide', CLOSE_LABEL]))
        expect(findHangulLabels(labels)).toEqual(['주 메뉴', '모바일 주 메뉴', '메뉴', '모바일 내비게이션 메뉴'])
        expect(hasLeakedLabels).toBe(false)
    })
})

describe('Toaster 문구', () => {
    test('넘기지 않으면 sonner 의 기본 문구와 Sharpening 모양 그대로다', async () => {
        const { Toaster } = await import('../components/toast')

        expect(await readToasterLabels(<Toaster />)).toEqual({
            region: 'Notifications alt+T',
            close: 'Close toast',
            isStyled: 'false',
            hasLeakedLabels: false,
        })
    })

    test('LocaleProvider 의 문구를 따르고 모양은 그대로다', async () => {
        const { Toaster } = await import('../components/toast')

        expect(await readToasterLabels(withEnglishLabels(<Toaster />))).toEqual({
            region: `${ENGLISH_LABELS.toaster.containerAriaLabel} alt+T`,
            close: ENGLISH_LABELS.toaster.close,
            isStyled: 'false',
            hasLeakedLabels: false,
        })
    })

    test('labels 와 containerAriaLabel 이 LocaleProvider 보다 강하다', async () => {
        const { Toaster } = await import('../components/toast')
        const labels = { containerAriaLabel: 'From labels', close: CLOSE_LABEL }

        expect(await readToasterLabels(withEnglishLabels(<Toaster labels={labels} />))).toMatchObject({
            region: 'From labels alt+T',
            close: CLOSE_LABEL,
        })
        expect(await readToasterLabels(withEnglishLabels(<Toaster labels={labels} containerAriaLabel='From prop' />))).toMatchObject({
            region: 'From prop alt+T',
            close: CLOSE_LABEL,
        })
    })

    test('toastOptions 를 넘기면 모양은 통째로 바뀌고 문구는 남는다', async () => {
        const { Toaster } = await import('../components/toast')

        expect(await readToasterLabels(withEnglishLabels(<Toaster toastOptions={{ className: 'custom' }} />))).toMatchObject({
            close: ENGLISH_LABELS.toaster.close,
            isStyled: 'true',
        })
        expect(await readToasterLabels(withEnglishLabels(<Toaster toastOptions={{ closeButtonAriaLabel: 'From options' }} />))).toMatchObject({
            close: 'From options',
        })
    })
})
