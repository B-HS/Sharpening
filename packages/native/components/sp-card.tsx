import { Children, type FC, type ReactNode } from 'react'
import { Text, View } from 'react-native'
import type { ViewProps } from 'react-native'
import { createSpCardStyles } from '../styles/create-sp-card-styles'
import { useSpTheme } from '../theme/use-sp-theme'

export type SpCardProps = Omit<ViewProps, 'style'> & {
    title?: string
    description?: string
    action?: ReactNode
    footer?: ReactNode
}

/**
 * Sharpening native card: zero outer padding, padded header/content/footer regions and full-bleed hairline dividers.
 */
export const SpCard: FC<SpCardProps> = ({ title, description, action, footer, children, ...props }) => {
    const theme = useSpTheme()
    const hasHeader = Boolean(title || description || action)
    const hasContent = Children.toArray(children).some((child) => child !== '')
    const styles = createSpCardStyles(theme, { hasHeader, hasContent })

    return (
        <View {...props} style={styles.container}>
            {hasHeader ? (
                <View style={styles.header}>
                    <View style={styles.headerText}>
                        {title ? (
                            <Text accessibilityRole='header' style={styles.title}>
                                {title}
                            </Text>
                        ) : null}
                        {description ? <Text style={styles.description}>{description}</Text> : null}
                    </View>
                    {action ? <View style={styles.action}>{action}</View> : null}
                </View>
            ) : null}
            {hasContent ? <View style={styles.content}>{children}</View> : null}
            {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
    )
}
