import type { FC } from 'react'
import { Text, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { createSpBadgeStyles, type SpBadgeVariant } from '../styles/create-sp-badge-styles'
import { useSpTheme } from '../theme/use-sp-theme'

export type SpBadgeProps = Omit<ViewProps, 'style' | 'children'> & {
    label: string | number
    variant?: SpBadgeVariant
}

/**
 * Sharpening native badge with a single-line tabular label; a zero value is muted except on the filled `default` variant.
 */
export const SpBadge: FC<SpBadgeProps> = ({ label, variant = 'secondary', ...props }) => {
    const theme = useSpTheme()
    const styles = createSpBadgeStyles(theme, { variant, value: label })

    return (
        <View accessibilityRole='text' {...props} style={styles.container}>
            <Text numberOfLines={1} style={styles.label}>
                {label}
            </Text>
        </View>
    )
}
