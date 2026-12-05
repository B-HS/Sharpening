import type { FC, ReactNode } from 'react'
import { Text, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { createSpEmptyStyles } from '../styles/create-sp-empty-styles'
import { useSpTheme } from '../theme/use-sp-theme'

export type SpEmptyProps = Omit<ViewProps, 'style' | 'children'> & {
    title: string
    description?: string
    icon?: ReactNode
    action?: ReactNode
}

/**
 * Sharpening native empty state: optional icon, title, muted description and a single action.
 */
export const SpEmpty: FC<SpEmptyProps> = ({ title, description, icon, action, ...props }) => {
    const theme = useSpTheme()
    const styles = createSpEmptyStyles(theme)

    return (
        <View {...props} style={styles.container}>
            {icon ? <View style={styles.icon}>{icon}</View> : null}
            <Text accessibilityRole='header' style={styles.title}>
                {title}
            </Text>
            {description ? <Text style={styles.description}>{description}</Text> : null}
            {action ? <View style={styles.action}>{action}</View> : null}
        </View>
    )
}
