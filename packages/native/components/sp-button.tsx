import type { FC, ReactNode } from 'react'
import { Pressable, Text } from 'react-native'
import type { PressableProps } from 'react-native'
import { createSpButtonStyles, type SpButtonSize, type SpButtonVariant } from '../styles/create-sp-button-styles'
import { useSpTheme } from '../theme/use-sp-theme'

export type SpButtonProps = Omit<PressableProps, 'style' | 'children' | 'hitSlop'> & {
    label?: string
    icon?: ReactNode
    variant?: SpButtonVariant
    size?: SpButtonSize
}

/**
 * Sharpening native button. Icon sizes render only `icon` and announce `label` as the accessibility label.
 */
export const SpButton: FC<SpButtonProps> = ({
    label,
    icon,
    variant = 'default',
    size = 'default',
    disabled,
    accessibilityLabel,
    accessibilityState,
    ...props
}) => {
    const theme = useSpTheme()
    const isDisabled = disabled ?? false
    const styles = createSpButtonStyles(theme, { variant, size, isDisabled })

    return (
        <Pressable
            {...props}
            accessibilityRole='button'
            accessibilityLabel={accessibilityLabel ?? label}
            accessibilityState={{ ...accessibilityState, disabled: isDisabled }}
            disabled={isDisabled}
            hitSlop={styles.hitSlop}
            style={({ pressed }) => [styles.container, pressed && styles.pressedContainer]}>
            {icon}
            {label && !styles.isIconOnly ? (
                <Text numberOfLines={1} style={styles.label}>
                    {label}
                </Text>
            ) : null}
        </Pressable>
    )
}
