import type { FC, ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import type { PressableProps } from 'react-native'
import { createSpSectionRowStyles } from '../styles/create-sp-section-row-styles'
import { useSpTheme } from '../theme/use-sp-theme'

export type SpSectionRowProps = Omit<PressableProps, 'style' | 'children'> & {
    title: string
    description?: string
    value?: string | number
    leading?: ReactNode
    trailing?: ReactNode
    isLast?: boolean
}

/**
 * Sharpening native settings/list row. Becomes a pressable button only when `onPress` is given; the last row drops its divider.
 */
export const SpSectionRow: FC<SpSectionRowProps> = ({
    title,
    description,
    value,
    leading,
    trailing,
    isLast = false,
    onPress,
    disabled,
    accessibilityState,
    ...props
}) => {
    const theme = useSpTheme()
    const isDisabled = disabled ?? false
    const styles = createSpSectionRowStyles(theme, { isLast, value })

    const content = (
        <>
            <View style={styles.leading}>
                {leading}
                <View style={styles.text}>
                    <Text numberOfLines={1} style={styles.title}>
                        {title}
                    </Text>
                    {description ? (
                        <Text numberOfLines={1} style={styles.description}>
                            {description}
                        </Text>
                    ) : null}
                </View>
            </View>
            {value !== undefined || trailing ? (
                <View style={styles.trailing}>
                    {value !== undefined ? <Text style={styles.value}>{value}</Text> : null}
                    {trailing}
                </View>
            ) : null}
        </>
    )

    if (!onPress) {
        return (
            <View {...props} accessibilityState={accessibilityState} style={styles.container}>
                {content}
            </View>
        )
    }

    return (
        <Pressable
            {...props}
            onPress={onPress}
            disabled={isDisabled}
            accessibilityRole='button'
            accessibilityState={{ ...accessibilityState, disabled: isDisabled }}
            style={({ pressed }) => [styles.container, pressed && styles.pressedContainer]}>
            {content}
        </Pressable>
    )
}
