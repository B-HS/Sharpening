import type { FC } from 'react'
import { STUDIO_HERO_FEATURES } from '@entities/studio/studio.constant'
import { ScannerStudio } from '@features/media-studio/scanner-studio.client'

export const MediaStudio: FC = () => (
    <ScannerStudio
        inspectorHeaderSlot={
            <div>
                <p className='sp-eyebrow'>INSPECTOR</p>
                <h1 className='mt-1 text-sm font-semibold text-foreground'>정밀 보정 파라미터</h1>
            </div>
        }
        heroFeatureStripSlot={
            <ul className='grid border-t border-border sm:grid-cols-3'>
                {STUDIO_HERO_FEATURES.map((feature) => (
                    <li
                        key={feature.index}
                        className='flex flex-col gap-1.5 border-b border-border px-4 py-3 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0'>
                        <span className='font-mono text-3xs text-signal tabular-nums'>{feature.index}</span>
                        <span className='text-xs font-medium text-foreground'>{feature.title}</span>
                        <span className='text-2xs leading-relaxed text-muted-foreground'>{feature.description}</span>
                    </li>
                ))}
            </ul>
        }
    />
)
