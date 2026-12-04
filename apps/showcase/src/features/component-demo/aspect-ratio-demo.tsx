import type { FC } from 'react'
import { AspectRatio } from '@shared/ui/aspect-ratio'
import { Card, CardContent, CardDescription, CardTitle } from '@shared/ui/card'

const RATIOS = [
    { label: '16 : 9', ratio: 16 / 9 },
    { label: '4 : 3', ratio: 4 / 3 },
    { label: '1 : 1', ratio: 1 },
] as const

const PREVIEW_RATIO = 16 / 9

export const AspectRatioDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>ratio · 너비를 따라 높이가 정해지는 비율 상자</p>
            <div className='grid grid-cols-3 items-start gap-3'>
                {RATIOS.map((item) => (
                    <AspectRatio key={item.label} ratio={item.ratio} className='grid place-items-center border border-border bg-muted'>
                        <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{item.label}</span>
                    </AspectRatio>
                ))}
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>카드 안 미디어 영역 · 상단 풀블리드</p>
            <Card className='max-w-sm'>
                <AspectRatio ratio={PREVIEW_RATIO} className='grid place-items-center border-b border-border bg-muted'>
                    <span className='text-xs text-muted-foreground'>배포 미리보기 영역</span>
                </AspectRatio>
                <CardContent className='flex flex-col gap-1'>
                    <CardTitle>console-preview-142</CardTitle>
                    <CardDescription>14:03 배포 · 미리보기는 항상 16 : 9 로 고정됩니다.</CardDescription>
                </CardContent>
            </Card>
        </section>
    </div>
)
