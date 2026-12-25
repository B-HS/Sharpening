'use client'

import { cn } from '@shared/lib/cn'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui/select'

type AdminFilterSelectProps<Value extends string> = {
    label: string
    options: readonly { value: Value; label: string }[]
    value: Value
    onValueChange: (next: Value) => void
    isCompactBelowSm?: boolean
}

export const AdminFilterSelect = <Value extends string>({
    label,
    options,
    value,
    onValueChange,
    isCompactBelowSm = false,
}: AdminFilterSelectProps<Value>) => {
    const isFiltered = value !== options[0]?.value

    const handleValueChange = (next: string) => {
        const nextOption = options.find((option) => option.value === next)

        if (nextOption) {
            onValueChange(nextOption.value)
        }
    }

    return (
        <Select value={value} onValueChange={handleValueChange}>
            <SelectTrigger
                aria-label={label}
                className={cn(
                    'h-full w-24 shrink-0 rounded-none border-0 border-e border-border bg-clip-padding px-3 focus-visible:border-border focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset lg:w-32',
                    isCompactBelowSm && 'max-sm:w-10 max-sm:justify-center max-sm:[&_[data-slot=select-value]]:hidden',
                    isCompactBelowSm && isFiltered && 'max-sm:bg-muted',
                )}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
