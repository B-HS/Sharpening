'use client'

import { Slider as RadixSlider } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type SliderProps = ComponentProps<typeof RadixSlider.Root>

const resolveSliderValues = (value: number[] | undefined, defaultValue: number[] | undefined, min: number) => {
    if (Array.isArray(value)) {
        return value
    }

    if (Array.isArray(defaultValue)) {
        return defaultValue
    }

    return [min]
}

export const Slider: FC<SliderProps> = ({ className, defaultValue, value, min = 0, max = 100, ...props }) => {
    const values = resolveSliderValues(value, defaultValue, min)

    return (
        <RadixSlider.Root
            data-slot='slider'
            defaultValue={defaultValue}
            value={value}
            min={min}
            max={max}
            className={cn('relative flex w-full touch-none items-center select-none data-[disabled]:opacity-40', className)}
            {...props}>
            <RadixSlider.Track data-slot='slider-track' className='relative h-px w-full grow overflow-hidden bg-border'>
                <RadixSlider.Range data-slot='slider-range' className='absolute h-full bg-signal' />
            </RadixSlider.Track>
            {values.map((_, thumbIndex) => (
                <RadixSlider.Thumb
                    key={`thumb-${thumbIndex}`}
                    data-slot='slider-thumb'
                    className='block h-3.5 w-2.5 rounded-[var(--sp-radius-thumb)] border border-signal bg-signal shadow-none transition-colors outline-none focus-visible:border-ring'
                />
            ))}
        </RadixSlider.Root>
    )
}
