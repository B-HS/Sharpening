'use client'

import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

type AdminFilterToggleProps<Value extends string> = {
    label: string
    options: readonly { value: Value; label: string }[]
    value: Value
    onValueChange: (next: Value) => void
}

export const AdminFilterToggle = <Value extends string>({ label, options, value, onValueChange }: AdminFilterToggleProps<Value>) => {
    const handleValueChange = (next: string) => {
        const nextOption = options.find((option) => option.value === next)

        if (nextOption) {
            onValueChange(nextOption.value)
        }
    }

    return (
        <ToggleGroup
            type='single'
            variant='flush'
            value={value}
            onValueChange={handleValueChange}
            aria-label={label}
            className='shrink-0 border-s-0 lg:border-e'>
            {options.map((option) => (
                <ToggleGroupItem key={option.value} value={option.value} className='lg:px-3'>
                    {option.label}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    )
}
