import { useRef, useState, type FC } from 'react'
import { Pressable, TextInput } from 'react-native'
import type { TextInputBlurEvent, TextInputFocusEvent, TextInputInstance, TextInputProps } from 'react-native'
import { createSpInputStyles } from '../styles/create-sp-input-styles'
import { useSpTheme } from '../theme/use-sp-theme'

export type SpInputProps = Omit<TextInputProps, 'style' | 'placeholderTextColor' | 'hitSlop'> & {
    isInvalid?: boolean
}

/**
 * Sharpening native single-line input: 32pt height, hairline border that turns to the ring token on focus.
 * A transparent 44pt touch area around the input focuses it, keeping the 32pt layout footprint.
 */
export const SpInput: FC<SpInputProps> = ({ isInvalid = false, editable, onFocus, onBlur, accessibilityState, ...props }) => {
    const inputRef = useRef<TextInputInstance>(null)
    const [isFocused, setIsFocused] = useState(false)
    const theme = useSpTheme()
    const isDisabled = editable === false
    const styles = createSpInputStyles(theme, { isFocused, isInvalid, isDisabled })

    const handleFocus = (event: TextInputFocusEvent) => {
        setIsFocused(true)
        onFocus?.(event)
    }

    const handleBlur = (event: TextInputBlurEvent) => {
        setIsFocused(false)
        onBlur?.(event)
    }

    return (
        <Pressable accessible={false} focusable={false} disabled={isDisabled} onPress={() => inputRef.current?.focus()} style={styles.touchArea}>
            <TextInput
                {...props}
                ref={inputRef}
                editable={!isDisabled}
                accessibilityState={{ ...accessibilityState, disabled: isDisabled }}
                placeholderTextColor={styles.placeholderColor}
                onFocus={handleFocus}
                onBlur={handleBlur}
                style={styles.input}
            />
        </Pressable>
    )
}
