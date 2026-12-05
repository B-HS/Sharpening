import type { FC } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { createSpTabsStyles, type SpTabsVariant } from '../styles/create-sp-tabs-styles'
import { useSpTheme } from '../theme/use-sp-theme'

export type SpTabsItem = {
    value: string
    label: string
    count?: number
    isDisabled?: boolean
}

export type SpTabsProps = Omit<ViewProps, 'style' | 'children'> & {
    items: readonly SpTabsItem[]
    value: string
    onValueChange: (value: string) => void
    variant?: SpTabsVariant
}

/**
 * Sharpening native controlled tab strip. `bar` scrolls horizontally and keeps the last divider; `fitted` fills the width and drops it.
 */
export const SpTabs: FC<SpTabsProps> = ({ items, value, onValueChange, variant = 'bar', ...props }) => {
    const theme = useSpTheme()
    const styles = createSpTabsStyles(theme, { variant })

    const triggers = items.map((item, index) => {
        const isActive = item.value === value
        const isDisabled = item.isDisabled ?? false
        const triggerStyles = styles.createTriggerStyles({ isActive, isLast: index === items.length - 1, count: item.count })

        return (
            <Pressable
                key={item.value}
                accessibilityRole='tab'
                accessibilityState={{ selected: isActive, disabled: isDisabled }}
                disabled={isDisabled}
                hitSlop={triggerStyles.hitSlop}
                onPress={() => onValueChange(item.value)}
                style={({ pressed }) => [triggerStyles.trigger, pressed && triggerStyles.pressedTrigger]}>
                <Text numberOfLines={1} style={triggerStyles.label}>
                    {item.label}
                </Text>
                {item.count !== undefined ? <Text style={triggerStyles.count}>{item.count}</Text> : null}
                {isActive ? <View style={triggerStyles.indicator} /> : null}
            </Pressable>
        )
    })

    return (
        <View accessibilityRole='tablist' {...props} style={styles.list}>
            {variant === 'bar' ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                    {triggers}
                </ScrollView>
            ) : (
                triggers
            )}
        </View>
    )
}
