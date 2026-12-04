'use client'

import type { FC, ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { DEFAULT_STUDIO_ADJUSTMENTS } from '@entities/studio/studio.constant'
import type { ExportImageFormat, ScanColorMode, StudioAdjustments } from '@entities/studio/studio.type'
import { Button } from '@shared/ui/button'
import { Marker } from '@shared/ui/marker'
import { ScrollArea } from '@shared/ui/scroll-area'
import { Slider } from '@shared/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

const ROTATION_STEPS = ['0', '90', '180', '270'] as const

type ScannerInspectorProps = {
    headerSlot: ReactNode
    scanMode: ScanColorMode
    onScanModeChange: (mode: ScanColorMode) => void
    exportFormat: ExportImageFormat
    onExportFormatChange: (format: ExportImageFormat) => void
    adjustments: StudioAdjustments
    onAdjustmentsChange: (next: StudioAdjustments) => void
    onResetAll: () => void
}

export const ScannerInspector: FC<ScannerInspectorProps> = ({
    headerSlot,
    scanMode,
    onScanModeChange,
    exportFormat,
    onExportFormatChange,
    adjustments,
    onAdjustmentsChange,
    onResetAll,
}) => {
    const hasModifiedValues =
        adjustments.exposure !== DEFAULT_STUDIO_ADJUSTMENTS.exposure ||
        adjustments.contrast !== DEFAULT_STUDIO_ADJUSTMENTS.contrast ||
        adjustments.sharpness !== DEFAULT_STUDIO_ADJUSTMENTS.sharpness ||
        adjustments.rotation !== DEFAULT_STUDIO_ADJUSTMENTS.rotation

    const handleScanModeChange = (next: string) => {
        if (next === 'color' || next === 'grayscale' || next === 'binary') {
            onScanModeChange(next)
        }
    }

    const handleFormatChange = (next: string) => {
        if (next === 'png' || next === 'jpeg' || next === 'webp') {
            onExportFormatChange(next)
        }
    }

    const handleRotationChange = (next: string) => {
        const numeric = Number(next)

        if (numeric === 0 || numeric === 90 || numeric === 180 || numeric === 270) {
            onAdjustmentsChange({ ...adjustments, rotation: numeric })
        }
    }

    return (
        <ScrollArea className='h-full bg-card'>
            <div className='flex flex-col p-0'>
                <div className='flex items-start justify-between gap-2 border-b border-border p-3'>
                    {headerSlot}
                    <Marker tone={hasModifiedValues ? 'signal' : 'neutral'} label={hasModifiedValues ? 'MODIFIED' : 'DEFAULT'} />
                </div>

                <div className='flex flex-col gap-2 border-b border-border p-3'>
                    <span className='sp-micro-label'>스캔 색 공간 (MODE)</span>
                    <ToggleGroup type='single' value={scanMode} onValueChange={handleScanModeChange} aria-label='스캔 색 공간' className='w-full'>
                        <ToggleGroupItem value='color' className='flex-1'>
                            컬러
                        </ToggleGroupItem>
                        <ToggleGroupItem value='grayscale' className='flex-1'>
                            회색조
                        </ToggleGroupItem>
                        <ToggleGroupItem value='binary' className='flex-1'>
                            문서 이진화
                        </ToggleGroupItem>
                    </ToggleGroup>
                </div>

                <Tabs defaultValue='tone'>
                    <TabsList variant='fitted'>
                        <TabsTrigger value='tone'>톤 · 선명도</TabsTrigger>
                        <TabsTrigger value='output'>회전 · 포맷</TabsTrigger>
                    </TabsList>

                    <TabsContent value='tone' className='flex flex-col gap-3 p-3'>
                        <div className='flex flex-col gap-1.5'>
                            <div className='flex justify-between text-2xs'>
                                <span id='scanner-exposure-label' className='text-muted-foreground'>
                                    노출 (Exposure)
                                </span>
                                <span className='font-mono tabular-nums'>{adjustments.exposure}</span>
                            </div>
                            <Slider
                                aria-labelledby='scanner-exposure-label'
                                value={[adjustments.exposure]}
                                onValueChange={(vals) => onAdjustmentsChange({ ...adjustments, exposure: vals[0] ?? 0 })}
                                min={-50}
                                max={50}
                            />
                        </div>
                        <div className='flex flex-col gap-1.5'>
                            <div className='flex justify-between text-2xs'>
                                <span id='scanner-contrast-label' className='text-muted-foreground'>
                                    대비 (Contrast)
                                </span>
                                <span className='font-mono tabular-nums'>{adjustments.contrast}</span>
                            </div>
                            <Slider
                                aria-labelledby='scanner-contrast-label'
                                value={[adjustments.contrast]}
                                onValueChange={(vals) => onAdjustmentsChange({ ...adjustments, contrast: vals[0] ?? 0 })}
                                min={-50}
                                max={50}
                            />
                        </div>
                        <div className='flex flex-col gap-1.5'>
                            <div className='flex justify-between text-2xs'>
                                <span id='scanner-sharpness-label' className='text-muted-foreground'>
                                    선명도 (Sharpness)
                                </span>
                                <span className='font-mono tabular-nums'>{adjustments.sharpness}</span>
                            </div>
                            <Slider
                                aria-labelledby='scanner-sharpness-label'
                                value={[adjustments.sharpness]}
                                onValueChange={(vals) => onAdjustmentsChange({ ...adjustments, sharpness: vals[0] ?? 0 })}
                                min={0}
                                max={100}
                            />
                        </div>
                    </TabsContent>

                    <TabsContent value='output' className='flex flex-col gap-3 p-3'>
                        <div className='flex flex-col gap-1.5'>
                            <span className='sp-micro-label'>회전 각도</span>
                            <ToggleGroup
                                type='single'
                                value={String(adjustments.rotation)}
                                onValueChange={handleRotationChange}
                                aria-label='회전 각도'
                                className='w-full'>
                                {ROTATION_STEPS.map((deg) => (
                                    <ToggleGroupItem key={deg} value={deg} className='flex-1 font-mono tabular-nums'>
                                        {deg}deg
                                    </ToggleGroupItem>
                                ))}
                            </ToggleGroup>
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <span className='sp-micro-label'>저장 포맷</span>
                            <ToggleGroup
                                type='single'
                                value={exportFormat}
                                onValueChange={handleFormatChange}
                                aria-label='저장 포맷'
                                className='w-full'>
                                <ToggleGroupItem value='png' className='flex-1'>
                                    PNG
                                </ToggleGroupItem>
                                <ToggleGroupItem value='jpeg' className='flex-1'>
                                    JPG
                                </ToggleGroupItem>
                                <ToggleGroupItem value='webp' className='flex-1'>
                                    WEBP
                                </ToggleGroupItem>
                            </ToggleGroup>
                        </div>

                        {exportFormat !== 'png' && (
                            <div className='flex flex-col gap-1.5'>
                                <div className='flex justify-between text-2xs'>
                                    <span id='scanner-quality-label' className='text-muted-foreground'>
                                        압축 품질 (Quality)
                                    </span>
                                    <span className='font-mono tabular-nums'>{adjustments.quality}%</span>
                                </div>
                                <Slider
                                    aria-labelledby='scanner-quality-label'
                                    value={[adjustments.quality]}
                                    onValueChange={(vals) => onAdjustmentsChange({ ...adjustments, quality: vals[0] ?? 90 })}
                                    min={40}
                                    max={100}
                                />
                            </div>
                        )}
                    </TabsContent>
                </Tabs>

                <div className='border-t border-border'>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar'
                        disabled={!hasModifiedValues}
                        onClick={onResetAll}
                        className='h-9 w-full justify-center'>
                        <RotateCcw className='size-3.5' />
                        <span>보정값 초기화</span>
                    </Button>
                </div>
            </div>
        </ScrollArea>
    )
}
