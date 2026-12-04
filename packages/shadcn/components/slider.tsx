'use client'

import { Slider as RadixSlider } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type SliderProps = ComponentProps<typeof RadixSlider.Root> & {
    thumbLabels?: readonly string[]
}

const resolveSliderValues = (value: number[] | undefined, defaultValue: number[] | undefined, min: number) => {
    if (Array.isArray(value)) {
        return value
    }

    if (Array.isArray(defaultValue)) {
        return defaultValue
    }

    return [min]
}

const resolveThumbLabelProps = (
    thumbLabel: string | undefined,
    isRange: boolean,
    ariaLabel: string | undefined,
    ariaLabelledBy: string | undefined,
) => {
    if (thumbLabel !== undefined) {
        return { 'aria-label': thumbLabel }
    }

    if (isRange) {
        return {}
    }

    return { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy }
}

export const Slider: FC<SliderProps> = ({
    className,
    defaultValue,
    value,
    min = 0,
    max = 100,
    thumbLabels,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...props
}) => {
    const values = resolveSliderValues(value, defaultValue, min)
    const isRange = values.length > 1
    const groupLabelProps = isRange ? { role: 'group', 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy } : {}

    return (
        <RadixSlider.Root
            data-slot='slider'
            defaultValue={defaultValue}
            value={value}
            min={min}
            max={max}
            className={cn('relative flex w-full touch-none items-center select-none data-[disabled]:opacity-40', className)}
            {...groupLabelProps}
            {...props}>
            <RadixSlider.Track data-slot='slider-track' className='relative h-px w-full grow overflow-hidden bg-border'>
                <RadixSlider.Range data-slot='slider-range' className='absolute h-full bg-signal' />
            </RadixSlider.Track>
            {values.map((_, thumbIndex) => (
                <RadixSlider.Thumb
                    key={`thumb-${thumbIndex}`}
                    data-slot='slider-thumb'
                    className='block h-3.5 w-2.5 rounded-[var(--sp-radius-thumb)] border border-signal bg-signal shadow-none transition-colors outline-none focus-visible:border-ring'
                    {...resolveThumbLabelProps(thumbLabels?.[thumbIndex], isRange, ariaLabel, ariaLabelledBy)}
                />
            ))}
        </RadixSlider.Root>
    )
}
