'use client'

import { useSyncExternalStore, type FC } from 'react'
import { Moon, SlidersHorizontal, Sun } from 'lucide-react'
import type { PaletteMode, RadiusMode, ThemeMode } from '@shared/constants/preset'
import { applyPresetToDom, getServerPresetSnapshot, readPresetSnapshot, subscribePresetChange } from '@shared/lib/preset-dom'
import { Button } from '@shared/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

export const ThemeSwitcher: FC = () => {
    const preset = useSyncExternalStore(subscribePresetChange, readPresetSnapshot, getServerPresetSnapshot)

    const nextTheme: ThemeMode = preset.theme === 'dark' ? 'light' : 'dark'
    const isLight = preset.theme === 'light'

    const handleToggleTheme = () => {
        applyPresetToDom({ ...preset, theme: nextTheme })
    }

    const handlePaletteChange = (next: string) => {
        if (next === 'neutral' || next === 'warm') {
            applyPresetToDom({ ...preset, palette: next as PaletteMode })
        }
    }

    const handleRadiusChange = (next: string) => {
        if (next === 'micro' || next === 'sharp') {
            applyPresetToDom({ ...preset, radius: next as RadiusMode })
        }
    }

    return (
        <div className='flex h-full shrink-0 items-stretch gap-0'>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        variant='outline'
                        size='bar-icon'
                        aria-label={isLight ? '다크 모드로 전환' : '라이트 모드로 전환'}
                        onClick={handleToggleTheme}
                        className='border-e-0 border-s border-border'>
                        {isLight ? <Sun className='size-3.5' /> : <Moon className='size-3.5' />}
                    </Button>
                </TooltipTrigger>
                <TooltipContent>{isLight ? '라이트 테마 · 클릭 시 다크 전환' : '다크 테마 · 클릭 시 라이트 전환'}</TooltipContent>
            </Tooltip>

            <DropdownMenu>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant='outline'
                                size='bar-icon'
                                aria-label='팔레트 및 반경 프리셋 설정'
                                className='border-e-0 border-s border-border'>
                                <SlidersHorizontal className='size-3.5' />
                            </Button>
                        </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        프리셋 ({preset.palette.toUpperCase()} · {preset.radius === 'micro' ? '0/2px' : '0px'})
                    </TooltipContent>
                </Tooltip>
                <DropdownMenuContent align='end' className='w-56'>
                    <DropdownMenuLabel>팔레트 (Palette)</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={preset.palette} onValueChange={handlePaletteChange}>
                        <DropdownMenuRadioItem value='neutral'>Neutral (무채색 콘솔)</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value='warm'>Warm (웜 페이퍼 · 잉크)</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>모서리 반경 (Radius)</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={preset.radius} onValueChange={handleRadiusChange}>
                        <DropdownMenuRadioItem value='micro'>Micro (구조 0px · 컨트롤 2px)</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value='sharp'>Sharp (전역 완전 직각 0px)</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
