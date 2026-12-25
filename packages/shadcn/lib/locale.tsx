'use client'

import { createContext, useContext, type FC, type ReactNode } from 'react'
import { resolveLabels, type LabelOverride, type SharpeningLabelOverrides, type SharpeningLabels } from '../lib/labels'

const DEFAULT_LOCALE = 'ko'

type LocaleContextValue = {
    locale: string
    labelLayers: readonly SharpeningLabelOverrides[]
}

const LocaleContext = createContext<LocaleContextValue>({ locale: DEFAULT_LOCALE, labelLayers: [] })

/**
 * Returns the BCP 47 language tag of the nearest `LocaleProvider`, or `ko` without one.
 */
export const useSharpeningLocale = () => useContext(LocaleContext).locale

/**
 * Resolves the labels of a client component: built-in text, outer to inner `LocaleProvider`, then the given overrides.
 */
export const useLabels = <Group extends keyof SharpeningLabels>(
    group: Group,
    defaults: SharpeningLabels[Group],
    ...overrides: readonly (LabelOverride<SharpeningLabels[Group]> | undefined)[]
) => resolveLabels(defaults, ...useContext(LocaleContext).labelLayers.map((layer) => layer[group]), ...overrides)

export type LocaleProviderProps = {
    locale?: string
    labels?: SharpeningLabelOverrides
    children: ReactNode
}

/**
 * Sets the language of dates and the default labels of every Sharpening client component below it. Nested providers replace only what they pass.
 */
export const LocaleProvider: FC<LocaleProviderProps> = ({ locale, labels, children }) => {
    const outer = useContext(LocaleContext)

    return (
        <LocaleContext value={{ locale: locale ?? outer.locale, labelLayers: labels ? [...outer.labelLayers, labels] : outer.labelLayers }}>
            {children}
        </LocaleContext>
    )
}
