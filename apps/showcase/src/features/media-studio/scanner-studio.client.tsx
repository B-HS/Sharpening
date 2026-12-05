'use client'

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FC, type ReactNode } from 'react'
import { Crop, Download, RotateCw, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { DEFAULT_STUDIO_ADJUSTMENTS } from '@entities/studio/studio.constant'
import type { ExportImageFormat, ScanColorMode, StudioAdjustments } from '@entities/studio/studio.type'
import { ScannerInspector } from '@features/media-studio/scanner-inspector.client'
import { AspectRatio } from '@shared/ui/aspect-ratio'
import { Button } from '@shared/ui/button'
import { Carousel } from '@shared/ui/carousel'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@shared/ui/context-menu'
import { Empty } from '@shared/ui/empty'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card'
import { Kbd } from '@shared/ui/kbd'
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarTrigger } from '@shared/ui/menubar'
import { ResizableSplit } from '@shared/ui/resizable'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

type ScannerStudioProps = {
    inspectorHeaderSlot: ReactNode
    heroFeatureStripSlot: ReactNode
}

export const ScannerStudio: FC<ScannerStudioProps> = ({ inspectorHeaderSlot, heroFeatureStripSlot }) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [hasDocument, setHasDocument] = useState(true)
    const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
    const [scanMode, setScanMode] = useState<ScanColorMode>('color')
    const [exportFormat, setExportFormat] = useState<ExportImageFormat>('png')
    const [adjustments, setAdjustments] = useState<StudioAdjustments>(DEFAULT_STUDIO_ADJUSTMENTS)
    const [isDragOver, setIsDragOver] = useState(false)

    const handleResetAll = () => {
        setAdjustments(DEFAULT_STUDIO_ADJUSTMENTS)
        setScanMode('color')
        toast.info('모든 보정 파라미터를 기본값으로 되돌렸습니다.')
    }

    const handleUploadedFile = (file: File) => {
        setUploadedFileName(file.name)
        setHasDocument(true)
        toast.success('로컬 원고 파일을 불러왔습니다.', { description: `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)` })
    }

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const selected = event.target.files?.item(0)
        event.target.value = ''

        if (selected) {
            handleUploadedFile(selected)
        }
    }

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault()
        setIsDragOver(false)
        const dropped = event.dataTransfer.files.item(0)

        if (dropped) {
            handleUploadedFile(dropped)
        }
    }

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
                return
            }

            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'o') {
                event.preventDefault()
                fileInputRef.current?.click()
                return
            }

            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'w') {
                event.preventDefault()
                setHasDocument(false)
                return
            }

            if (!event.metaKey && !event.ctrlKey && event.key.toLowerCase() === 'r') {
                event.preventDefault()
                setAdjustments(DEFAULT_STUDIO_ADJUSTMENTS)
                toast.info('단축키(R)로 보정값을 초기화했습니다.')
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    const brightnessFactor = (100 + adjustments.exposure) / 100
    const contrastFactor = (100 + adjustments.contrast + (scanMode === 'binary' ? 60 : 0)) / 100
    const grayscaleAmount = scanMode === 'color' ? 0 : 1
    const previewFilter = `brightness(${brightnessFactor.toFixed(2)}) contrast(${contrastFactor.toFixed(2)}) grayscale(${grayscaleAmount})`

    const slides = [
        {
            id: 'frame-01',
            label: uploadedFileName ? `${uploadedFileName} · 4점 정렬` : '스캔 원고 01 · A4 계약서',
            content: (
                <AspectRatio ratio={16 / 9} className='grid place-items-center bg-sidebar p-6'>
                    <div
                        style={{ filter: previewFilter, transform: `rotate(${adjustments.rotation}deg)` }}
                        className='sp-reticle relative h-40 w-64 border border-border bg-card p-4 transition-transform duration-180'>
                        <span className='absolute inset-e-2 top-1.5 font-mono text-3xs text-signal tabular-nums'>LOUPE x3</span>
                        <div className='text-center'>
                            <p className='sp-eyebrow'>{uploadedFileName ?? 'SCAN FRAME 01'}</p>
                            <p className='mt-2 font-mono text-xs text-foreground tabular-nums'>
                                EXP {adjustments.exposure} · CON {adjustments.contrast} · SHP {adjustments.sharpness}
                            </p>
                        </div>
                    </div>
                </AspectRatio>
            ),
        },
        {
            id: 'frame-02',
            label: '스캔 원고 02 · 영수증 원근 보정',
            content: (
                <AspectRatio ratio={16 / 9} className='grid place-items-center bg-sidebar p-6'>
                    <div
                        style={{ filter: previewFilter, transform: `rotate(${adjustments.rotation}deg)` }}
                        className='sp-reticle h-40 w-44 border border-border bg-card p-4 transition-transform duration-180'>
                        <div className='text-center'>
                            <p className='sp-eyebrow'>RECEIPT EDGE</p>
                            <p className='mt-2 font-mono text-xs text-signal tabular-nums'>AUTO PERSPECTIVE</p>
                        </div>
                    </div>
                </AspectRatio>
            ),
        },
    ]

    return (
        <div className='flex min-h-0 flex-1 flex-col lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden'>
            <input
                ref={fileInputRef}
                type='file'
                accept='image/*'
                tabIndex={-1}
                aria-label='원고 이미지 파일 선택'
                onChange={handleFileChange}
                className='sr-only'
            />

            <Menubar data-sticky-chrome='sub-bar' className='h-sub-bar shrink-0 md:sticky md:top-header md:z-20 lg:static'>
                <MenubarMenu>
                    <MenubarTrigger className='w-36 justify-start px-3.5 md:w-rail'>파일</MenubarTrigger>
                    <MenubarContent>
                        <MenubarItem onSelect={() => fileInputRef.current?.click()}>
                            <span>로컬 이미지 열기</span>
                            <Kbd>Ctrl+O</Kbd>
                        </MenubarItem>
                        <MenubarItem
                            onSelect={() => {
                                setUploadedFileName(null)
                                setHasDocument(true)
                            }}>
                            <span>기본 샘플 원고 복원</span>
                        </MenubarItem>
                        <MenubarSeparator />
                        <MenubarItem onSelect={() => setHasDocument(false)}>
                            <span>캔버스 비우기 (레티클 드롭존)</span>
                            <Kbd>Ctrl+W</Kbd>
                        </MenubarItem>
                    </MenubarContent>
                </MenubarMenu>
                <MenubarMenu>
                    <MenubarTrigger className='px-3.5 xl:w-bar-cell xl:justify-start'>보정</MenubarTrigger>
                    <MenubarContent>
                        <MenubarItem onSelect={handleResetAll}>
                            <span>모든 슬라이더 초기화</span>
                            <Kbd>R</Kbd>
                        </MenubarItem>
                    </MenubarContent>
                </MenubarMenu>
                <div className='ms-auto flex h-full items-stretch gap-0'>
                    <div className='hidden items-center border-s border-border px-3 font-mono text-2xs text-muted-foreground tabular-nums sm:flex'>
                        {hasDocument ? `${scanMode.toUpperCase()} · ${adjustments.rotation}deg` : 'IDLE'}
                    </div>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                size='bar'
                                variant='outline'
                                disabled={!hasDocument}
                                aria-label='현재 보정값으로 내보내기'
                                className='w-20 justify-center border-e-0 border-s border-border px-2'
                                onClick={() =>
                                    toast.success(`${exportFormat.toUpperCase()} 내보내기를 완료했습니다.`, {
                                        description: `${scanMode.toUpperCase()} · 회전 ${adjustments.rotation}deg`,
                                    })
                                }>
                                <Download className='size-3.5' />
                                <span>저장</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>현재 보정값으로 이미지 저장 ({exportFormat.toUpperCase()})</TooltipContent>
                    </Tooltip>
                </div>
            </Menubar>

            <ResizableSplit
                defaultRatio={68}
                className='min-h-0 flex-1'
                left={
                    <ContextMenu>
                        <ContextMenuTrigger className='flex h-full min-h-[460px] flex-col justify-between border-b border-border bg-background lg:min-h-0 lg:border-b-0'>
                            {hasDocument ? (
                                <div className='mx-auto my-auto w-full max-w-2xl p-4 sm:p-6 3xl:max-w-4xl'>
                                    <Carousel slides={slides} />
                                </div>
                            ) : (
                                <div
                                    onDragOver={(event) => {
                                        event.preventDefault()
                                        setIsDragOver(true)
                                    }}
                                    onDragLeave={() => setIsDragOver(false)}
                                    onDrop={handleDrop}
                                    className={isDragOver ? 'my-auto bg-signal/5 p-4 transition-colors sm:p-6' : 'my-auto p-4 sm:p-6'}>
                                    <Empty
                                        hasReticle
                                        icon={<Upload className='size-6' />}
                                        title='문서 이미지를 드래그하거나 선택하세요'
                                        description='4코너 시그널 레티클 프레임 안에 이미지를 놓으면 원근 보정 캔버스가 열립니다.'
                                        action={
                                            <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
                                                <Button variant='signal' size='sm' onClick={() => fileInputRef.current?.click()}>
                                                    파일 선택
                                                </Button>
                                                <Button variant='outline' size='sm' onClick={() => setHasDocument(true)}>
                                                    샘플 원고 열기
                                                </Button>
                                            </div>
                                        }
                                        className='bg-transparent'
                                    />
                                </div>
                            )}

                            <div>
                                {heroFeatureStripSlot}
                                <div className='flex items-center justify-between border-t border-border px-4 py-2.5 text-2xs text-muted-foreground'>
                                    <span>우클릭 도구 메뉴 및 단축키(Ctrl+O, Ctrl+W, R)를 지원합니다.</span>
                                    <HoverCard>
                                        <HoverCardTrigger asChild>
                                            <button type='button' className='font-mono underline underline-offset-4'>
                                                프로파일 ICC
                                            </button>
                                        </HoverCardTrigger>
                                        <HoverCardContent align='end' className='p-3'>
                                            <p className='text-xs font-semibold'>Display P3 · sRGB Fallback</p>
                                            <p className='mt-1 text-2xs text-muted-foreground'>원본 비파괴 로컬 캔버스 LUT 파이프라인</p>
                                        </HoverCardContent>
                                    </HoverCard>
                                </div>
                            </div>
                        </ContextMenuTrigger>
                        <ContextMenuContent>
                            <ContextMenuItem onSelect={() => toast.info('4점 코너 자동 탐지를 실행했습니다.')}>
                                <Crop className='size-3.5' />
                                <span>코너 자동 탐지</span>
                            </ContextMenuItem>
                            <ContextMenuItem
                                onSelect={() =>
                                    setAdjustments((prev) => ({
                                        ...prev,
                                        rotation: ((prev.rotation + 90) % 360) as StudioAdjustments['rotation'],
                                    }))
                                }>
                                <RotateCw className='size-3.5' />
                                <span>90도 시계 방향 회전</span>
                            </ContextMenuItem>
                        </ContextMenuContent>
                    </ContextMenu>
                }
                right={
                    <ScannerInspector
                        headerSlot={inspectorHeaderSlot}
                        scanMode={scanMode}
                        onScanModeChange={setScanMode}
                        exportFormat={exportFormat}
                        onExportFormatChange={setExportFormat}
                        adjustments={adjustments}
                        onAdjustmentsChange={setAdjustments}
                        onResetAll={handleResetAll}
                    />
                }
            />
            <GoToTopRail className='lg:hidden' />
        </div>
    )
}
