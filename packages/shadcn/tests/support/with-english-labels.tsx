import type { ReactNode } from 'react'
import { LocaleProvider } from '../../lib/locale'
import { ENGLISH_LABELS } from './english-labels'

/**
 * Wraps a tree in a `LocaleProvider` that replaces every label with English text.
 */
export const withEnglishLabels = (scene: ReactNode) => (
    <LocaleProvider locale='en' labels={ENGLISH_LABELS}>
        {scene}
    </LocaleProvider>
)
