import type { TextStyle, ViewStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import type { SpTheme } from '../theme/create-sp-theme'
import { createSpTextStyle } from './create-sp-text-style'
import { getSpTouchSlop } from './get-sp-touch-slop'
import { resolveSpNumericColor } from './resolve-sp-numeric-color'

export const SP_TABS_VARIANTS = ['bar', 'fitted'] as const

export type SpTabsVariant = (typeof SP_TABS_VARIANTS)[number]

const { dimensions, spacing } = SHARPENING_NATIVE_TOKENS

const TABS_HEIGHT = dimensions['nav-item-height']
const TRIGGER_PADDING_X = spacing.unit * 3.5
const TRIGGER_GAP = spacing.unit * 1.5

type SpTabsStyleOptions = {
    variant: SpTabsVariant
}

type SpTabsTriggerStyleOptions = {
    isActive: boolean
    isLast: boolean
    count: number | undefined
}

/**
 * Builds SpTabs styles: gapless 36pt strip with hairline dividers on the logical end side, a hairline active indicator and context-aware trailing border.
 * The `bar` scroll view extends past the strip by the touch slop on both sides so its triggers keep a 44pt touch height.
 */
export const createSpTabsStyles = (theme: SpTheme, { variant }: SpTabsStyleOptions) => {
    const isFitted = variant === 'fitted'
    const touchSlop = getSpTouchSlop(TABS_HEIGHT)

    return {
        list: {
            flexDirection: 'row',
            alignItems: 'stretch',
            height: TABS_HEIGHT,
            gap: 0,
            paddingHorizontal: 0,
            borderBottomWidth: theme.hairlineWidth,
            borderBottomColor: theme.colors.border,
            backgroundColor: theme.colors.muted,
        } satisfies ViewStyle,
        scroll: {
            marginVertical: -touchSlop,
        } satisfies ViewStyle,
        scrollContent: {
            flexDirection: 'row',
            alignItems: 'stretch',
            gap: 0,
            paddingVertical: touchSlop,
        } satisfies ViewStyle,
        createTriggerStyles: ({ isActive, isLast, count }: SpTabsTriggerStyleOptions) => ({
            hitSlop: { top: touchSlop, bottom: touchSlop },
            trigger: {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: TRIGGER_GAP,
                flex: isFitted ? 1 : undefined,
                flexShrink: 0,
                paddingHorizontal: TRIGGER_PADDING_X,
                borderEndWidth: isFitted && isLast ? 0 : theme.hairlineWidth,
                borderEndColor: theme.colors.border,
                backgroundColor: isActive ? theme.colors.card : 'transparent',
            } satisfies ViewStyle,
            pressedTrigger: (isActive ? {} : { backgroundColor: theme.colors.card }) satisfies ViewStyle,
            label: {
                ...createSpTextStyle({
                    size: 'xs',
                    weight: isActive ? 'semibold' : 'medium',
                    color: isActive ? theme.colors.foreground : theme.colors['muted-foreground'],
                }),
                flexShrink: 1,
            } satisfies TextStyle,
            count: createSpTextStyle({
                size: 'xs',
                weight: 'medium',
                color: resolveSpNumericColor(theme, count, isActive ? 'foreground' : 'muted-foreground'),
            }),
            indicator: {
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: theme.hairlineWidth,
                backgroundColor: theme.colors.foreground,
            } satisfies ViewStyle,
        }),
    }
}
